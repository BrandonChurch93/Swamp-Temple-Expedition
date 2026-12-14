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

## Frame 2, a try (written 6:16 PM MT, Dec 12, 2026): the low boughs fork and end higher
By the deputy's note n4753 ("Frame 2 (boughs) and 3 (altar) after, each its own commit"). Not judged, not marked, nothing landed.
- Heads: agent/heart-shape 67e8fd85f9c6a378a2a6d51e73434e506d3ce7ad (the files), a15a1ea691c857940a0517580b4433a21385e50d (one number of the record put right); agent/heart-shape-bake 65b0bfd1c2757165753ad780ef5c1d7fb4f6ab34 (the bake), 00eb3373ea49c348d296cb82c72dfdd7634e273f (the same number in the note).
- DID: pipeline/blender/heart/shapes.json, boughs only: forkOverFloorM 4.2-5.8 to 5.8-7.0; endOverFloorM 2.75-3.4 to 4.9-5.8; hangerLengthM 0.7-1.7 to 0.5-1.45. heart/build.py untouched.
- MEASURED: a bake of cb507b4de writes main's crown and boughs byte for byte (2 s). With the new numbers the crown's file is still main's bytes.
- MEASURED tries by rays (boughs' share of the frame; their lowest row), each baked to the memory disk, one at a time, room read first: end 4.3-5.2, fork 5.4-6.6, hangers 0.5-1.3: 2.84, row 151. End 5.0-5.8, fork 5.8-7.0, hangers 0.5-1.3: 0.04, row 19. End 4.6-5.6, fork 5.6-6.8, hangers 0.6-1.5: 1.47, row 138. End 4.85-5.7, fork 5.7-6.9, hangers 0.6-1.6: 1.11, row 125. End 4.8-5.8, fork 5.8-7.0, hangers 0.5-1.3: 0.05, row 19. End 5.0-5.8, fork 5.8-7.0, hangers 0.6-1.6: 1.24, row 134. TAKEN: end 4.9-5.8, fork 5.8-7.0, hangers 0.5-1.45: 0.41, rows 0-98, in the column bands 320-480 and 640-960 (S12's sprigs by eye: x 380-520 and 700-900, rows 0-30). Main: 8.64, rows 0-188.
- Sums laid (sha256): heart/low-boughs-of-the-giant-tree-with-their-leaves.glb 3,045,576 B f5677cc4a21c1310efc061f0a15e322707d45f76a4db96ed9acb97e2fbae24a7; heart/models.json 4e791f7f3e92cb6738c894437ef0ea874751b05ba4373005e33b22af8f1094a3. Triangles 35,463 to 40,545.
- MEASURED bytes: public/ 361,898 more. Hosted: 360,208,951 after frame 1; 360,407,356 now (198,405 more; 251,421 fewer than main's 360,658,777).
- MEASURED tests, none changed, each alone: tsc clean; crown 8/8; heart 13/13; stone 7/7; roots 8/8; heart-way 4/4; held 4/4; parts check reads as the lists give it. Not run again this frame: escape made.test.ts (it reads the stone tables, which this frame does not touch).
- Picture: pictures/heart-shape-round2-three-panel.png (3840x720, unmarked; sha256 984339dcc318ddb5c5589f94d84da4df8b128eab6cbadf8812b20e1b76dfed3e); the key went to the deputy alone. The round's still (frames 1 and 2 together): sha256 c28a5f56137520e5822ad2ad35ea19199ad6266f4b551eaad99995caf16872ca.
- SEEN by me (no score): the lid of leaves is gone; a few hanging sprigs stay by the trunk.
- NOT BETTER: the top is now one flat green sky, 67 percent of the top 150 rows and 14.8 percent of the frame (MEASURED by rays; 4.8 on main), where S12 has a hazy forest. The sky's tone is not mine. No forest model exists; the heart's area ends at the walls' outer face (bounds x -5.6 to 5.6, z -52.2 to -39.5; walls reach 6.41), so a forest cannot be the tree's dressing under stone.test.ts ("inside the area"). An ask for the lead, not done.
- BELIEVED: the far wall's top stands lower in the frame than S12's (row 159 by my sum, S12 about 130 by eye); that is the layout's wall height, not mine.
- UNKNOWN: what the light does now that the boughs shade less; how the boughs look from the walk.
- MY FAULT: the record first said the frame's top is 4.5 m over the floor at the far wall; MEASURED it is 4.78. Put right in both branches by new commits.

## Singles with their records (written 6:24 PM MT, Dec 12, 2026; the deputy's note n4772)
- The stills of frames 1 and 2 were first drawn before their commits, so their records said a changed tree. DRAWN AGAIN on clean trees, one at a time, room read before each (7,965 MB work and 3,893 MB memory disk at the least): heart.test, preview, 1280x720, tick 0, seed 1936, each built first.
  - pictures/singles/heart-shape-frames-1-and-2-a15a1ea69-heart.test-preview-1280x720-tick0-seed1936.png and .json: commit a15a1ea69, sha256 c28a5f56137520e5822ad2ad35ea19199ad6266f4b551eaad99995caf16872ca (the same bytes as the first draw).
  - pictures/singles/heart-shape-frame-1-530ba217f-...: commit 530ba217f, sha256 2a379801c81bc53f279e88bd4f4ef706ed28faed6718b8c669165887ac1b84df (the same bytes as the first draw).
  - pictures/singles/heart-shape-main-bd5306b05-...: commit bd5306b05, sha256 fb1262b1effccb15abdbae2057dcd02776c27221399950286578860932461f10 (MEASURED: the same bytes as the still drawn at 8f77a8ff6).
- Each PNG is as the tool wrote it; its record is the .json of the same name, as the tool wrote it (the tool names it x.json, not x.record.json), unedited.
- The two three-panel sheets stay on the branch (nothing is removed); they have a fixed order and no record, and are not to be judged from.
- MY FAULT: the frame 2 mail was 1,579 characters, over the 1,500 allowed; I sent it uncounted. Every mail is counted before it goes from here on.
- STATED by the deputy (n4772): build no forest and change no test until the lead rules; npm run budget is not run again without the deputy's word.

## Frame 3, a try (written 6:57 PM MT, Dec 12, 2026): the altar and the thick root across its front; "root rebaked without the unlaid tone"
By the deputy's notes n4753 and n4779 (option b, terms 1 to 5). Not judged, not marked, nothing landed.
- Heads: agent/heart-shape 0690c83d4b7ad731873bad37989659dabc18380d (the files; the still's commit), 310f729edc85ed6407ec9e1953858d630e38b8e4 (one number of the record put right, words only); agent/heart-shape-bake f15ea568fa4f23640e7e33fa12b86971d6fef45b (the named setting), 6eabeeea41e21010ad908feb8cf50648323602c0 (the shapes; the bake), 240e7bcff94d4a7175c4fb116667ea60183834f9 (the same number in the note; MEASURED: its bake writes the same 88 files as 6eabeeea's).
- THE TONE'S FACTS, for the lead: wallGrowth.rootTone (take 58) gives every root of the heart's stone bake a tone a point, the attribute _TONE. MEASURED on the thick root as the bake head made it: 0.56 to 1.85; positions, normals and masks as main's. No file with it was ever laid on main; main's page tones any mesh that carries it (READ: src/world/outside.ts, src/world/surfaces.ts TONE_ATTRIBUTE). Files of the bake head that carry it: the thick root, the wall's moss and roots, the pier's clasp roots. Only the thick root is laid here, without it.
- TERM 1 (a named setting in the committed recipe): stone-shapes.json `leftOutOfThisBake.keys` = ["wallGrowth.rootTone"], with its note; stone.py hands the hall's script the shapes without those keys (a file in a folder of the system's own for the run; a path that names no key stops the bake). The hall's script pipeline/blender/roots/build.py is untouched (sha256 112448588c8aa2d4... as before). The numbers of wallGrowth.rootTone stand as they were: take the setting out and the tone is baked again.
- TERM 2 (two runs, the same bytes), MEASURED: two runs of 6eabeeea write the same bytes in all 88 files. Sums (sha256): thick-root-across-the-altar-front.glb 81,784 B 9cff37bc32fa47138e9d1c995780e1232bff86703e9b017ddbfb38c3a788565f; rough 35,456 B e8801297e3ed9830c40f784e32416c9dfd6b407e2037db2248a4c04ffe81450f; altar-under-the-tree.glb 149,144 B a0f22d81aebc7c11ac0112c2b31ae651cd98591442f91774bd8f29b33c95d49d; rough 59,620 B 075cded0fdc71a1401e1660aedf38ac8e7dd15ff39543ea6ddb0eb4ab191eca0; tables f5dee69053c9031480396ec1875dfc8ab0e044f2a33e7aefac8d34bfcfb81471, rough 864a75f2efddff30a670d0a07dfd4f4d6393692f14f199451442c8a6533fdf43.
- TERM 3 (attributes by code), MEASURED: main's thick root and altar, both sets: COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0. This frame's four files: the same set, no _TONE. (The bake head before the setting: the root had _TONE as a sixth.)
- TERM 5: the pier's clasp roots and the wall's moss and roots are not laid. MEASURED: with the setting and the shapes of before, those two and the thick root come out byte for byte as main's files, both sets.
- DID, the altar (stone.faces ^Altar): cap.backM 0.03 to 0.006; proudM -0.004 to 0 (new); blockM 0.4-0.7 to 0.5-0.6; rings upM 0.17 to 0.175, pitchM 0.042 to 0.056, deepM 0.035 to 0.045, moss01 0.6 to 1; jointM 0.012-0.03 to 0.004-0.01; edgeM 0.02-0.05 to 0.006-0.012; brokenM 0.14 to 0.06.
- DID, the root (tree.lying): strands [[0.95,1],[0.45,0.9],[0.4,0.8]] to [[0.95,1],[0.5,0.7]]; courses valley, fall, valley to valley, valley; valleyPower 2.2 to 10; humpFrom01 0.2 to 0; humpTo01 0.9 to 0.88; lowRadius01 0.55 to 0.3; end01 0.5 to 1.
- WHY, READ and SEEN in tries: the body stood 0.03 m and more behind the cap's face and was drawn black in the cap's shade (so the reader's "thin slab" is the cap alone); a ring is cut in cells of the set's ringCellM (0.024 full set), so rings 0.042 apart had under two cells each.
- TRIES (each baked to the memory disk and drawn at heart.test, one job at a time, room read first; not kept, not handed in; the drawn tries lie in out/work/tries on this machine only): a) three courses of small blocks, body 0.03 back: the middle black. b) the same, body up to the cap's face: courses read, rings lost. c) narrower joints: the same. d) one course of three stones, rings 4 at 0.056: rings faint, a corner broken open as a black hole. e) brokenM 0.06, moss01 1, deepM 0.045: rings read; the root a U of two like ends. f) humpTo01 0.88, second strand lower: the one laid. MEASURED: the laid files are the bytes of try f, and the still of the clean tree is the bytes of try f's still.
- MEASURED by rays, the altar's front (x 498-796, y 485-572): before (frames 1 and 2, and the same on main): altar 49 of 100 (48.85), thick root 37 (37.26), paving 6, orchids 5. After: altar 67, thick root 24, orchids 5, paving 3. The altar 2.15 percent of the frame, x 501-793, y 470-566.
- MEASURED bounds: altar x -0.924 to 0.726, y -0.999 to -0.528, z -47.002 to -46.197; root x -0.979 to 0.762, y -1.0 to -0.501, z -46.2 to -46.0 (each in its layout box; stone.test.ts 7/7).
- MEASURED triangles: full set 547,340 to 547,506; smaller set 172,534 to 172,164 (of 200,000).
- MEASURED bytes: hosted 360,407,356 after frame 2; 360,397,523 now (9,833 fewer; 261,254 fewer than main's 360,658,777).
- MEASURED tests, none changed, each alone: tsc clean; stone 7/7; heart 13/13; crown 8/8; roots 8/8; held 4/4; tests/world/heart-way 4/4; escape made 9/9; parts check reads as the lists give it.
- Picture: pictures/singles/heart-shape-frames-1-2-and-3-0690c83d4-heart.test-preview-1280x720-tick0-seed1936.png and .json (the tool's record, unedited: commit 0690c83d4, commitDirty false, no stand-in; sha256 10ad0b68c8007f2be7c458b438cce288a10ba0a81a0a1693d32d6ba3926cc30e). Drawn after the commit on a clean tree.
- SEEN by me (no score): a low bench of three stones under a cap of three slabs, a round of green rings on its middle stone; one root down from the cap's right end, thin along the foot, up at the left end.
- NOT BETTER: the rings read as green bands on grey, not as cut relief with its own shade as S12's; their edges are stepped. One course of three stones where S12 has courses of small blocks. The root's high end is a blunt end at the cap's right corner. Black gaps in the paving under the altar's front and before it stay (the reader's "float").
- UNKNOWN: how the altar and root look from the walk and other views; whether a reader finds "a carved altar" at 1280 wide (the altar is 292 by 96 pixels).
- ASK (waits on the deputy): the paving, the passage landing and the stepping slabs come out of my bake branch as the bytes of agent/scenes-far-heart-leafcolour, not main's (the bake branch holds that take's shapes). The front's slabs over black gaps are in my task; I build on neither read-only branch without the deputy's word.
- Tools added: tools/try-altar.sh, tools/set-altar-try.py, tools/stones-of-altar.py.
- MY FAULT: the commit message of 0690c83d4 and the first records said the altar had 50 of 100 of its front before; MEASURED it is 48.85 (49). Put right in RECIPE.md, ASSETS.md and the shapes' note by new commits (words only; one more bake of the bake branch's new head to prove the same bytes); the commit message stands as written.

## Frame 4 (7:06 to 7:26 PM MT, Dec 12, 2026): the front slabs, baked from main's shapes by the named setting

- STATED by the deputy (n4788): no building on bytes main does not hold; way (2): bake the slabs from main's shapes by a named setting in the committed recipe, two runs the same bytes, attributes equal to main's by code, named in the hand-in's first line. Before the frame, the line on parts/PARTS.json: sent 7:06 PM MT.
- The setting (bake branch 49c9d90ee, stone-shapes.json `leftOutOfThisBake`: moved, set, keys; read by stone.py): the strewn leaves as main's files were made with them (perSquareM 70, middleShare01 0.55, heaps as in takes 3 to 75, no apartM, no thinBy); rootTone left out as in frame 3. MEASURED: with it and the shapes of before, all 88 files equal this branch's but the trunk and root flare (not laid): paving, landing, stepping slabs, ferns, orchids = main's bytes in both sets.
- MEASURED before (frame of 0690c83d4; rays from the layout's camera plus the drawn pixels; region x 330-1100, y 560-720; tools/front.py, tools/world.py): 14.4 of 100 pixels darker than 25 of 255 (72 of 100 paving, 28 stepping slabs). 6.5 of 100 of the region = the plain box the hall's script lays 0.06 m under a solid's stones (masks shut, wet, bare), 76 of 100 of it dark. The slabs' sides (3,360 px): mean light 27, 71 of 100 dark. READ in build.py: a floor stone's sides are joint faces (shut 1 - shut01 = 0.15); the box and its masks are one setting for all the heart's stone (not changed).
- Tries (memory disk, not kept; paving and slabs laid uncommitted, drawn): r4-a (paving joints/edges/breaks smaller, proudM -0.02..0; slabs' sides seen): dark 7.5; r4-b (+ paving shut01 0.45): 5.8; r4-c (+ jointM 0.006..0.016, edgeM 0.008..0.022, leanM 0.016): 4.5.
- Bake 048cb7594ba9009bf269c721de13db58ee0f3ad8 (shapes only; build.py sha256 112448588c8aa2d4... as before). Two runs, the same bytes in all 88 files (sum of the sums list f234bb62c9f6...). By code: the ten files carry COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0, the same materials as main's, no _TONE.
- Laid (commit ccbf69aac2ab73eafde3c642857b05c85a2ddcc2), five files in both sets, because the leaves lie on the paving's stones and the ferns and orchids stand on them: chamber-paving 3,207,928 B 84daf3094ee1... (rough 2,703,176 f6357193e4cf...); stepping-slabs 96,864 37ea02e90194... (rough 86,896 83ebdc981b45...); passage-landing 32,060 76ca07ce190d... (rough 23,160 79ec1698a61c...); ferns-on-the-paving 1,687,328 815af3759614... (rough 1,687,324 b8ab6812e64e...); orchids 792,504 e4382e5f442b... (rough 792,496 f2f04338d8fe...); tables 5b4a174e4557..., rough 082d48d88167.... The tables also take the two dressing boxes and the bake's counts stone.litter (5,162 to 5,313 pieces) and stone.ferns (246 to 239 fronds; 9 of 25 ferns keep their place, 16 moved).
- MEASURED after, on the frame as drawn (ccbf69aac, clean tree; id buffer of the laid files): dark 4.9 of 100 (14.4 before); the box under the stones 1.1 of 100 of the region (6.5); slabs' sides mean light 47, 10 of 100 dark; ferns 2.5 of 100 of the region (4.7 before: fewer fronds at the front).
- Triangles: 547,506 to 548,530; rough 172,164 to 172,634 (of 200,000). Hosted bytes MEASURED: 360,397,523 to 360,431,282 (+33,759; 227,495 under main bd5306b05).
- Tests, none changed, each alone: tsc clean; stone 7/7; heart 13/13; crown 8/8; roots 8/8; held 4/4; tests/world/heart-way 4/4; escape made 9/9; parts --check reads as the lists give it. parts/PARTS.json: none added or removed (349); 42 heart stone entries changed (37 by the table's sum alone; the five laid also by file sum and script branch/commit); 57 lines.
- Picture: pictures/singles/heart-shape-frame-4-ccbf69aac-heart.test-preview-1280x720-tick0-seed1936.png and .json (record unedited: commit ccbf69aac, commitDirty false; sha256 b8edc54fc9d243daae0b31296c2f73930d4d791585e11025390908181a6f0c80).
- SEEN by me (no score): the slabs before the altar lie on a closed paving with grey-brown sides; no wide black slits under them; thin dark seams between the paving's stones.
- NOT BETTER: two joints at the very front still show the box under the stones, black; the paving is flatter and less broken than before (n3047 asked for "broken, tilted slabs"); slabs are 0.06 m thick by the layout's box (S12: thick slabs on dark earth); fewer fern fronds at the front left and right; the stones' shade is the light's.
- UNKNOWN: the look from the walk and the other views; whether a reader still says "float".
- MY FAULTS: (1) frame 3 left the table's count stone.tree.lying at 3 while the laid root has 2 strands; put right in this commit (no test reads it). (2) The first still of this frame was refused by the tool (dist built from the commit before); I rebuilt from the head and drew again; no check was changed.
- Tools added: tools/try-stone.sh, tools/set-rule.py, tools/front.py, tools/world.py; tools/lay-shape.py now carries named counts (FACTS=) and a laid dressing file's box.

## The right pier (7:31 to 7:38 PM MT, Dec 12, 2026; the clock read at the end): two tries, NO frame; stopped by what is not mine

- STATED by the deputy (n4792): go on to the right pier as a try, same terms.
- MEASURED on frame 4 (id buffer): the pier is x 1086-1257, y 44-536 (7.9 of 100 of the frame), 8.3 m off, mean colour 124,109,72 of 255; the walls behind it at 11 m are 43,43,33. The thin dark strip at the frame's right edge (x 1256-1279, all the height, 69,59,39) is passage-wall-right.glb at 2.0 m, not the pier.
- Try r5-a (not kept): the pier's own masks up (faceLow01 0.75 to 1.8, lowOverM 6, jointHigh01 0.9, wallLowWet01 1, stainFrom01 0.1); clasp roots 5, radiusM 0.03-0.06, top01 0.5, material Cracked grey root bark. MEASURED in the file: mean moss mask 0.39 to 0.52. MEASURED in the drawn pixels of the pier: 99,90,63 to 97,88,60 (top third); 149,130,84 to 149,129,84 (lowest third).
- Try r5-b (not kept; picture and record under pictures/tries/, drawn on a dirty tree, a try and no hand-in; sha256 of the PNG in the record): masks at their utmost (faceLow01 6, lowOverM 40, jointHigh01 1, stainFrom01 0); roots 4, radiusM 0.035-0.065, material Thick hanging vine bark (a dark brown: 0.16,0.135,0.105 where the hanging root curtain is 0.24,0.135,0.065). MEASURED: the pier 96,86,59 (top), 115,100,66 (middle), 149,129,84 (lowest): at most 3 of 255 darker. The roots 151,124,71 before, 145,128,86 with the dark surface: the red a third less in the surface, 4 of 100 less in the picture.
- What I conclude (BELIEVED, from those numbers): about four fifths of what is drawn at the pier is the lit air before it, not its surface; no surface of mine makes it "a dark root-wrapped pillar". A root that is not orange is lost against the pier in this air (SEEN in r5-b). The light, shafts and air are the heart light builder's; I changed nothing there.
- Restored: the clone and the bake worktree are at their commits (ccbf69aac, 048cb7594); nothing of the tries is kept or laid. Hosted bytes unchanged (360,431,282).
- The idol (READ, not tried): the drawn idol is public/models/hands/idol.glb (the hands' unit; 28 by 47 pixels in the judged view, 58,63,41); the layout says "Its form is open with Brandon". The roots round it (heart, cutVines) are laid out way by way by the lead's order (the deputy's note n3184) and cut by the walker. I change neither without a word.
- Tools added: tools/set-text.py; tools/lay-shape.py takes MATERIALS=new for a file whose surface is named anew (not used in any laid frame).

## Frame 5, a try (7:39 to 8:05 PM MT, Dec 12, 2026; the clock read at the end): the fallen block at the left

- STATED by the deputy (n4793): the pier waits on the air, no roots for it now; the idol's form and its roots stay; next the fallen block at left, as a try, same terms.
- What: shapes only (`fallenBlock` of stone-shapes.json; bake branch agent/heart-shape-bake 8e93aa28c; the hall's script untouched, sha256 112448588c8aa2d4... as before). The slab wider than high and thinner, steeper (leanDeg 42 for 52), its outline broken (corner cuts, chips, struck-off corners), a worn shoulder at its rim, sunk 0.07 m, seven rings 0.056 m apart as deep as before (0.06 m), grooves shut and mossier, the right rubble stone flat and thin. The block's place stays.
- MEASURED: two runs the same bytes, all 88 files (sum of the list of sums 7c85a3bddd02...). One file in both sets differs from the clone's (the trunk and root flare apart, as before): 474,200 to 605,620 B, 11,646 to 15,190 triangles, sha256 9a031ddfda0c...; smaller set 75,936 to 76,716 B, 1,326 to 1,344, 598556a91c0d.... Attributes = main's five, the same material, no _TONE (by code).
- MEASURED in the file (tools/outline.py): the slab fills 0.877 of the least rectangle about its outline (0.941 before); face 0.92 by 0.71 m (0.84 by 0.75).
- MEASURED by rays (nothing drawn): the block is first seen in 3.21 of 100 of the frame, x 155-491, y 531-719 (5.07; x 145-501, y 490-719 before); the altar's 19,757 pixels and the thick root's 6,753 the same; no pixel changes its file but where the block was or is.
- MEASURED in the still's pixels of the block: light 65 of 255 in the mean, tenth darkest 42, tenth lightest 83 (71, 54, 87 before).
- Tests, none changed, each alone: tsc clean; stone 7, heart 13, crown 8, roots 8, held 4, heart-way 4, escape made 9: all pass. parts check reads as the lists give it. PARTS.json by name: 0 added, 0 removed, 42 changed since frame 4 (44 since main).
- Triangles: 548,530 to 552,074; smaller set 172,634 to 172,652 (of 200,000). Hosted bytes (du of dist after npm run build): 360,431,282 to 360,516,068 (+84,786; 142,709 fewer than main).
- The still: agent/heart-shape 755d92c46 (commitDirty false in its record), pictures/singles/heart-shape-frame-5-755d92c46-heart.test-preview-1280x720-tick0-seed1936.png and .json, sha256 99732a2d0d03a240d92fe82c566074687679fee0f8203ef17088a2cf02c8022a. Its bytes are the last try's bytes (cmp), drawn before the commit on a dirty tree: the picture did not change with the commit.
- Five tries drawn in all (r6-a to r6-e, local, not pushed); the fifth's numbers are the frame's.
- NOT BETTER / what I only believe: the block is smaller in the frame than before (BELIEVED smaller than S12's); the fern before it hides its lower left; a pale rim shows at its lower right side; the grain and the light on it are not mine. SEEN in the same still, not touched in this frame: the layout's fallen slab at the frame's left edge (x 0-132) is a square slab whose rings are cut in steps: it may be the reader's "neat cube" as much as the block was (UNKNOWN which he meant).
- MY FAULT in this step: the first try's lay was called with the smaller set's path as a second file and stopped half way (one file copied, no table written); I restored the clone from git and laid again. Nothing of it was kept.

## Frame 6, a try (8:08 to 8:31 PM MT, Dec 12, 2026; the clock read at the end): the fluted pier at the left and the slab at the left edge

- STATED by the deputy (n4796): frame 5 is read; next the slab at the left edge and the pier behind it, as frame 6, a try, same terms; if that pier too is lit air and not surface, stop and say so with the measures.
- MEASURED before (frame 5, id buffer and the still's pixels): the pier x 68-253, y 100-539, 8.0 m off, mean 78,73,53 of 255; by thirds 61,62,49 (y 100-250), 74,70,51 (250-400), 114,100,66 (400-540): only the lowest third stands in the lit air. So this pier is surface for two thirds and I went on (the right pier was 124,109,72 all over).
- What: shapes only (rules ^Fluted pier and ^Fallen slab of stone-shapes.json, each with its shapeFrame6Note; bake branch agent/heart-shape-bake 26aed3d7b; the hall's script untouched, sha256 112448588c8aa2d4... as before). The pier: whole courses (no broken edges, smaller chips, tighter lean), a lower and plainer broken top, five broad channels 0.045 m deep for four narrow ones 0.07 m deep, mossier and damper masks. The slab: four rings 0.12 m apart and 0.034 m deep for five at 0.095 and 0.045, rounder edges, mossed faces, a top that is not a wet pale face. Both keep their layout boxes.
- MEASURED: two runs the same bytes, all 88 files (sum of the list of sums b4f8324f246a...). Two files in both sets differ from the clone's (the trunk and root flare apart, as before): the pier 315,280 to 368,000 B, 8,290 to 9,732 triangles, sha256 4e6ccc3eaa26...; smaller set 264,616 to 317,516 B, 6,866 to 8,300, 8eeff7c963bc...; the slab 271,660 to 271,664 B, 7,420 triangles as before, 5bcf6a5b18db...; smaller set 83,876 B, 2,126 as before, e2aeff89d4a7.... Attributes = main's five, the same material, no _TONE (by code, all four files).
- MEASURED by rays (nothing drawn): the pier is first seen in 7.21 of 100 of the frame, x 67-252, y 100-539 (7.07 before); the slab 3.70 of 100, x 0-133, y 420-710 (3.65); 2,592 pixels change their first file, all within x 0-253, y 100-706.
- MEASURED in the still's pixels: 97,975 pixels differ from frame 5, all within x 0-254, y 100-710. The pier 77,73,53 in the mean (78,73,53 before); by thirds 63,64,50 / 72,67,49 / 114,100,65. The slab 66,64,49 (69,67,51). The frame's left 15 of 100: 68,71,50 (69,72,51 before; S12 67,63,37). No pixel of either darker than 12 of 255 in light, before or after.
- MEASURED in the tries (r7-a to r7-d, local, drawn on a dirty tree, not pushed): channels 0.095 m deep drew as hard black bars and 0.05 m deep left one black slot: the black box that lies 0.06 m behind the stones' faces (stone.backM) stands through. A broken edge on the slab (brokenM 0.3) showed that box behind the break. The slab's ring at 0.045 m did the same in steps (SEEN in frame 5's still as a stepped black ring; BELIEVED the same in the frames before, not looked at for it). The frame's numbers stay short of the box.
- Tests, none changed, each alone: tsc clean; stone 7, heart 13, crown 8, roots 8, held 4, heart-way 4, escape made 9: all pass. parts check reads as the lists give it. PARTS.json by name: 0 added, 0 removed, 42 changed since frame 5 (44 since main); 348 rows.
- Triangles: 552,074 to 553,516; smaller set 172,652 to 174,086 (of 200,000). Hosted bytes (du of dist after npm run build): 360,516,068 to 360,564,477 (+48,409; 94,300 fewer than main).
- The still: agent/heart-shape f9e755a92 (commitDirty false in its record), pictures/singles/heart-shape-frame-6-f9e755a92-heart.test-preview-1280x720-tick0-seed1936.png and .json, sha256 144ec8729aef62c3e46a90495e72556e79a964bcead5db71056353ffa0c6c4b3. Drawn after the commit, from a build of the head. Its numbers were not drawn before as a try (the last try had the channels at 0.05 m).
- NOT BETTER / what I only believe: the tone at the left hardly moved (the measures above): still no "dark mossy block". The channels are soft shallow bands where S12's are deep and dark: deeper ones strike the black box, and that box's depth is the stone's own number for every solid (not changed). The slab's rings are fainter than before, though no longer black steps; their net is the set's (tiers.film.ringCellM), shared with the walls' rings. A thin dark line still shows under the pier's middle course. The pier's lowest third is lit air (the light builder's). The grain is the look's.
- UNKNOWN: the look from the walk and the other views; whether a reader reads the left better or worse.
- MY FAULTS in this step: (1) I wrote 8:28 PM into the recipe and the assets row while the clock read 8:27; put right before the commit. (2) The first try used a broken edge that bared the black box; thrown away.
- Tools added: tools/set-in.py (a text set after a unique anchor in the shapes).

## Frame 7, a try (5:16 to 5:33 PM MT, Dec 13, 2026; the clock read at the end): the low boughs and their leaves back into the top of the judged view

- STATED by the deputy (n4820, 5:16 PM, replaces the order of work of n4810): a third fresh blind reader read frame 6 beside main and the picture: main 3.8, frame 6 3.0, below main; f9e755a92 does not land. The lead's order from f9e755a92: (a) the canopy and low boughs back into the top of the judged view as the approved picture shows them; (b) the near left pier back as a dark mossed frame at the edge, and the dark right-hand frame; (c) the tree no longer a bare smooth cone; (d) keep the altar's front spiral seen and the rounder disc; roots thick and rounded on the altar's sides and top, never across the front spiral. Then stepping stones; queued: thin dark roots on the wall, orchids few and small, the taller curved wall. The next sheet is read against main.
- This frame is (a) alone. (b), (c), (d) are not in it.
- What: three numbers of pipeline/blender/heart/shapes.json (boughs, with its shapeFrame7Note; bake branch agent/heart-shape-bake eff8bb2a5; heart/build.py untouched): forkOverFloorM 5.8-7.0 to 5.0-6.4; endOverFloorM 4.9-5.8 to 3.8-4.4; hangerLengthM 0.5-1.45 to 0.5-1.4 (main's: 4.2-5.8, 2.75-3.4, 0.7-1.7).
- MEASURED: main's three numbers bake main's boughs file byte for byte. Two bakes of the frame's numbers, the same bytes: boughs 2,766,340 B, 36,734 triangles, sha256 f3c1d3353038cee1c68f1ca171d6559dc0eb0f8966ce32009d7980aa6ae4d743 (frame 2's 3,045,576 B, 40,545; main's 2,683,692 B, 35,463); the crown's file main's bytes, not laid. Attributes and materials by code the same set as main's file; no _TONE.
- MEASURED by rays through frame 6's stone files (the boughs' share of the frame; of the top 60 rows by eighths of the width): main's numbers 9.30, 36 95 90 41 59 96 81 30. End 3.0-3.6, fork 4.4-5.9, hangers 0.7-1.6: 9.57. End 3.3-3.9, fork 4.6-6.0, hangers 0.6-1.5: 7.47, 0 67 95 48 41 94 67 1. THE FRAME'S, end 3.8-4.4, fork 5.0-6.4, hangers 0.5-1.4: 4.92, rows 0-187, 0 51 74 42 37 76 58 3; top 150 rows: boughs 23 percent, sky 47. End 4.1-4.8, fork 5.2-6.5: 3.17.
- SEEN by me (no score), two tries drawn (4.92 and 7.47): at 4.92 leaves hang on both sides of the trunk down to about row 110, both top corners stay open; at 7.47 the leaves run nearly across, near main's lid.
- Tests, none changed, each alone: tsc clean; stone 7, heart 13, crown 8, roots 8, held 4, heart-way 4, escape made 9: all pass. parts check reads as the lists give it. PARTS.json by id: 0 added, 0 removed, 2 changed since frame 6 (the boughs, and the crown's row by the table's sum), 44 since main; 349 rows.
- Hosted bytes (du of dist after npm run build): 360,564,477 to 360,405,477 (159,000 fewer; 253,300 fewer than main's 360,658,777).
- The still: agent/heart-shape 5a19fcfe9 (commitDirty false in its record), pictures/singles/heart-shape-frame-7-5a19fcfe9-heart.test-preview-1280x720-tick0-seed1936.png and .json, sha256 4e178eff687194d05243aeee2dbdf6ea6321e1aa1fac94976ea27f479b50bcac; the same bytes as the try drawn before the commit.
- NOT BETTER / what I only believe: the approved picture's leaves are fewer and higher (to about row 40, by eye); mine reach row 110 by the trunk and are flat dark cards, where the picture's are small and sunlit. A green sky still stands over the wall at both sides. Whether a reader calls this a canopy or again a lid is UNKNOWN.
- UNKNOWN: what the heart's light does under more leaves (not mine); the look from the walk.
- NOT IN THIS FRAME, begun under n4810 before n4820 came and kept aside, nothing laid, nothing committed: the tree. The named setting was widened so that the bake writes main's trunk, root flare and roots byte for byte (MEASURED: all 86 files of a bake equal the clone's); three tries drawn on a dirty tree (t7a to t7c, local): trunk above01 0.74 to 0.86, trunkCut01 0.2 to 0.08, bark furrows narrower and shallower (barkPower and fine.power 2 to 5, barkCut01 0.16 to 0.09, fine.cut01 0.12 to 0.07), roots: thick 4 to 2 and fatter, thin 5 to 0, stout 7 to 0, buttress 3+3 to 2+2 starting 0.7-1.3 m over the floor (1.5-2.6), sway 0.45 to 0.7. SEEN by me: a straight thick trunk with plates, flaring only low. It waits for (c); the working text is in the bake worktree, uncommitted, and a copy of its diff lies in out/work/notes (local).
- Tools added: tools/set-after.py (a text set of the first standing of a key after a unique anchor in the stone shapes; prints every path that differs).

## Frame 8, a try (5:35 to 6:07 PM MT, Dec 13, 2026; the clock read at the end): the near block at the left edge back as a mossed frame

- STATED by the deputy (n4820), the lead's order (b): "the near left pier back as a dark, mossed frame at the edge, and the dark right-hand frame". This frame is the LEFT half of (b). The right-hand frame is NOT done (below). (c), (d) are not in it.
- What: the rule of Chamber wall, run 15 in pipeline/blender/heart/stone-shapes.json (with its shapeFrame8Note; bake branch agent/heart-shape-bake 59bc4f225; the numbers went in at 5ac38b712; stone.py and the shared roots/build.py untouched): endBreak.fromUpM 0.5 to 1.5 (reach 0.7 to 1.3 m as before): the end stands whole to the course 1.6 m up and is broken over it. The run's own stoneMasks (none before): faceLow01 3.0, faceUp01 1.0, jointHigh01 0.9, wallLowWet01 0.9, lowOverM 5.0, patchM 0.3, stainMoss01 2.5, stainFrom01 0.1.
- MEASURED: two bakes the same bytes, all 88 files. Beside the clone's, the bake differs in run 15 (both sets) and in the tree's trunk and root flare (the committed recipe does not yet bake those two as main's; not laid; the clone keeps main's). Run 15: 209,372 to 321,340 B, 4,474 to 7,259 triangles, sha256 0af9879f2188...; smaller set 144,528 to 215,428 B, 2,646 to 4,233, e6ccb6611204... (main's 563,992 and 365,388 B). Attributes and materials by code = main's in both sets; no _TONE. Sets: 556,301 triangles; smaller 175,673 of 200,000.
- MEASURED by rays: run 15 is first seen in 12.0 of 100 of the frame, x 0-206, y 108-719, 1.6 to 2.0 m off (main's 8.0, x 0-203, y 0-636; fromUpM 1.6 gave the same top row). It covers frame 6's slab at the left edge; the fluted pier behind it falls from 7.2 to 3.15 of 100 (x 67-252).
- MEASURED in the stills over the run's pixels, mean of 255: the hall's own masks 84,69,46 (plain tan in sun); faceLow01 3.0 with the hall's patches 80,67,43 (green only on the top two blocks); faceLow01 8.0 77,65,40 (the lower rows did not move: the patch noise is under its threshold there); THE FRAME'S (patchM 0.3 and the stain's moss) 68,59,32, by sixths of the height 53,49,23 / 56,52,23 / 87,74,46 / 76,64,38 / 57,50,24 / 65,57,30. S12 over x 0-200: rows 190-360 72,64,40; rows 360-530 77,66,39.
- THE RIGHT-HAND FRAME, not done, MEASURED: the pier at the near right stands 8.1 to 9.0 m off, x 1086-1257, y 44-536. Its seen faces already carry a moss mask of 0.67 in main's file; with masks made four times stronger (0.77 in the file) its pixels moved from 124,109,72 to 123,108,71. Its paleness is the lit air before it, not its surface. Its masks stay main's. The passage wall at the right fills 1.17 of 100, x 1256-1279, 2.0 m off, dark (69,59,39). By the layout's numbers: for a dark edge as wide as S12's (from about x 1157) the wall's far end would have to stand 0.14 m into the passage beyond its solid; the bounds test allows 0.15. I did not do it: it uses the test's allowance to its end and narrows the seen passage. A second way: roots that clasp that wall's end, as a new piece of dressing (a new file, a new row; they would lie on the passage floor too). Not done either. Both are the lead's to rule on.
- Tests, none changed, each alone: tsc clean; stone 7, heart 13, crown 8, roots 8, held 4, heart-way 4, escape made 9: all pass. parts check reads as the lists give it. PARTS.json by id: 0 added, 0 removed, 42 changed since frame 7 (run 15, and every stone part's row by the table's sum), 44 since main; 349 rows.
- Hosted bytes (du of dist after npm run build): 360,405,477 to 360,508,197 (102,720 more; 150,580 fewer than main's 360,658,777).
- The still: agent/heart-shape 0938af961 (commitDirty false in its record), pictures/singles/heart-shape-frame-8-0938af961-heart.test-preview-1280x720-tick0-seed1936.png and .json, sha256 c1874e99c62cca07af931571d0a51ecbd0a4d97a0d48abbfea1b8e8c3ea0b15c; the same bytes as the last try drawn before the commit.
- NOT BETTER / what I only believe: the block is olive and half in sun, not dark; its green is an even wash in small patches where S12 has dark stone with moss on tops and in the flutes; its upper edge is a straight shelf at row 108 with a second block's broken edge behind; the sky still shows over it (S12's block runs out of the frame's top). It is wider in the frame than main's (12.0 against 8.0) because the passage wall before it stays out of view since frame 1.
- UNKNOWN: whether a reader calls it a frame or a tan box; the look from the walk (the run is 1.6 m from the judged camera, the walker passes it).
- MY FAULTS in this step: (1) a call of tools/set-rule.py wrote a second stoneMasks key into the right pier's rule; mended by text before any bake was kept. (2) The commit of the numbers on the bake branch (5ac38b712) went out without its note: the note's place stood twice in the file, the script stopped, and my command line committed all the same; the note followed in fdfa3ff81. (3) In that note I wrote 5:58 PM while the clock read 5:57; set right in 59bc4f225. Three commits where one was due; no number differs between them.
- Tools added: tools/rays.sh (the id buffer of the judged view through a bake folder; it was a local file before).

## Frame 9, a try (6:09 to 6:27 PM MT, Dec 13, 2026; the clock read at the end): the tree a near-straight barked trunk with a few fat roots

- STATED by the deputy (n4820), the lead's order (c): "the tree no longer a bare smooth cone"; and (d): "keep the gains: the altar's front spiral seen, the rounder disc; roots thick and rounded on the altar's sides and top, never across the front spiral". From n4810: "a thick near-straight trunk flaring only in the bottom third, a few fat roots wrapping across it and over the altar, bark and moss".
- What: the tree of pipeline/blender/heart/stone-shapes.json (with its shapeFrame9Note; bake branch agent/heart-shape-bake 35b464541; stone.py and the shared roots/build.py untouched). (1) The named setting leftOutOfThisBake widened (five keys of the tree left out, thirteen set) so the recipe bakes the tree as main holds it. (2) The frame's numbers. Trunk: above01 0.74 to 0.86, trunkCut01 0.2 to 0.08, barkCut01 0.16 to 0.09, fine.cut01 0.12 to 0.07, the setting's barkPower and fine.power 5.0 (main's bake 2.0). Roots: stout 7 to 0, thin 5 to 0, thick 4 to 3 of radius 0.11-0.16 m from 3.7-5.0 m up; the four grip roots from 3.7-4.6 m up (1.0-1.8); driftRadPerM 0.3 to 1.0, swayRad 0.45 to 0.7; buttress roots two a side from 0.7-1.3 m up. 26 roots become 11 (forks not counted).
- MEASURED (under frame 7's step, before the frame's numbers): with the widened setting and the two powers at 2.0 every file of a bake equals the clone's.
- MEASURED: two bakes the same bytes, all 88 files, and the same as the last try drawn (t9c). Beside the clone's the bake differs in three parts alone, both sets: trunk 2,810,236 B and 81,600 triangles (as main's count and size; new bytes, sha256 58770b29fff1...); root flare 281,432 B, 7,680 (658b8b23f22c...); roots 2,493,600 to 1,827,664 B, 66,456 to 49,650 triangles (f1f59a43d918...); smaller set: trunk 255,728 B, flare 28,024 B, roots 146,908 to 81,704 B, 2,664 to 1,504 triangles. Attributes and materials by code = main's in both sets; no _TONE. Sets: 556,301 to 539,495 triangles; smaller 175,673 to 174,513 of 200,000.
- MEASURED by rays, the outline of trunk, flare and roots together, columns at a row (frame 8's in brackets): row 20: 522-752 (560-723); 100: 525-749 (551-731); 200: 525-773 (523-740); 300: 532-780 (489-779); 400: 526-792 (480-812); 460: 410-888 (412-889). So 224 to 266 columns wide from the top to row 400 (frame 8: 163 widening to 332), and the flare below row 400 as before. Shares of the frame: trunk 5.79 to 5.54, flare 1.13 to 1.18, roots 8.54 to 9.50 of 100.
- MEASURED for (d), by rays: the idol 0.08, the roots round it 0.27, the thick root across the altar front 0.73 of 100: all three as in frame 8 (their files are not in the bake's differences). The altar is seen in 20,034 pixels (19,719 in frame 8). Of the tree's roots, 1,213 pixels lie inside the altar's box in the frame (1,621 in frame 8) and none on the inner part of its front face, in either frame. The slab at lower left is frame 6's, untouched.
- SEEN by me (no score), tries drawn on a dirty tree: t9a (thick roots from 1.6-3.4 m: blunt root beginnings in view on the trunk's sides at rows 180 and 290), t9b (the same with thin tops: they read as horns), t9c = the frame (every root begins over the frame's top: fat cords run down both sides of the trunk from the top edge to the foot).
- Tests, none changed, each alone: tsc clean; stone 7, heart 13, crown 8, roots 8, held 4, heart-way 4, escape made 9: all pass. parts check reads as the lists give it. PARTS.json by id: 0 added, 0 removed, 42 changed since frame 8 (three parts' files and scripts, and every stone part's row by the table's sum), 44 since main; 349 rows.
- Hosted bytes (du of dist after npm run build): 360,508,197 to 360,083,221 (424,976 fewer; 575,556 fewer than main's 360,658,777).
- The still: agent/heart-shape 9cc93233d (commitDirty false in its record), pictures/singles/heart-shape-frame-9-9cc93233d-heart.test-preview-1280x720-tick0-seed1936.png and .json, sha256 1a246118091bc847c85d6585391fc8a986c5b62d96eb42664a92f4e7bc60b7b5; the same pixels as try t9c. It differs from frame 8's in 167,015 pixels, x 188-1200, y 0-575.
- NOT BETTER / what I only believe: S12's roots cross the trunk on a slant and clasp the idol; mine run nearly straight down its two sides as two pairs of cords, and the trunk's middle is bare bark with a broad green wash below row 240. With the roots on its sides the trunk is some 230 columns wide where S12's is about 195 (by eye). (d): no root of mine lies on the altar's top in view; fewer of my roots touch the altar than in frame 8; the dark root at its right is the other rule's. The bark's plates are long upright ridges, sandy; S12's bark is dark, cracked across.
- UNKNOWN: whether a reader still says cone; the look from the walk and from the idol's close views (the roots' starts stand 3.7 m up and more: a walker who looks up sees their beginnings, which I did not draw).
- Room at the end: 7,713 MB work, 2,615 MB memory disk (my line 2,200; every stone bake takes about 37 MB of it and I remove nothing without word).

## Frame 10, a try (6:29 to 6:55 PM MT, Dec 13, 2026; the clock read at the end): three low rounded mossy stepping stones and a flatter paving round them

- STATED by the deputy (n4820), the lead's order: "three or four low mossy stepping stones in place of the eight to ten thick sharp slabs, the plinth left seen (the water's surface there is another builder's)". STATED by the deputy while I worked: n4859 (6:36 PM), the lead's ruling TT2 on the right dark frame: "way 2, the roots clasping the wall's end, as a new file. Way 1 is refused: no check is left without room. Usual road: own line, added tests only, the bounds test untouched, a sheet when it stands (main's own still, the new take, S12), nothing lands on green alone"; and "Both free figures before each still; none under 2,400 MB memory or 800 MB work". n4864 (6:42 PM): no git fetch, pull, merge or rebase by any builder; GitHub read by ls-remote of one ref or gh api only.
- What: pipeline/blender/heart/stone-shapes.json, the rules of the stepping slabs and of the chamber paving (each with its shapeFrame10Note; bake branch agent/heart-shape-bake c78dfce07; stone.py and the shared roots/build.py untouched, sha256 112448588c8aa2d4...). The layout's solid and its walk box stay (2.6 by 0.06 by 1.2 m). Slabs: blockM 0.7-1.15 to 0.62-0.9, jointM 0.05-0.14 to 0.12-0.24, crackShare01 0.34 to 0, chipShare01 0.6 to 1, chipM 0.14 to 0.2, brokenShare01 0.7 to 0, brokenM 0.32 to 0.14, edgeM 0.008-0.014 to 0.02-0.028, its own stoneMasks (faceUp01 0.08 to 1.6, patchM 0.7 to 0.45, floorWet01 0.8 to 0.15, poolTimes 3 to 0.5). Paving: proudM -0.02..0 to -0.008..0, leanM 0.016 to 0.006, crackShare01 0.4 to 0.15, chipShare01 0.55 to 0.3.
- THE PAVING'S NUMBERS BEND the lead's note n3047 line 5 (take 43: "broken, tilted slabs"): the paving is flatter again. For the lead's ruling; named in the hand-in's first line.
- MEASURED: two bakes the same bytes, all 88 files, and the same as the last try (s10d). Beside the clone's the bake differs in five parts, both sets: the paving (3,207,928 to 3,087,724 B, 45,315 to 43,071 triangles; its stone 20,519 to 17,707, its leaves 24,796 to 25,364 = 142 more leaves: fewer split stones, so more leaves lie whole on a stone; the litter's numbers untouched), the slabs (96,864 to 89,228 B, 1,399 to 1,247), and the ferns, the orchids and the landing's leaves, which stand on the paving and moved by 0.018, 0.014 and 0.006 m at most, up or down. Attributes and materials the same set as main's, no _TONE. Sets: full 539,495 to 537,099 triangles, rough 174,513 to 173,191.
- MEASURED in the file: three stones (x -1.09 to -0.43, -0.2 to 0.26, 0.43 to 1.33 m; tops y -0.954 to -0.940) and one shard beside them at x -1.31 to -1.11 (frame 9: four stones and a shard; one was split in two).
- MEASURED by rays and the two stills, frame 9 to frame 10: the stones 3.08 to 2.59 of 100 of the frame, x 427-999, y 585-657; mean colour 67,60,41 to 61,58,40; darker than 25 of 255: 4.9 to 3.6 of 100; green over red in 31.3 to 53.6 of 100 of their pixels. Front region (x 330-1100, y 560-720): darker than 25: 5.2 to 3.7 of 100; paving seen under the stones' own height (y under -1.055) 1,316 to 390 pixels. (My note under frame 9's step gave 6.6 and 5.9 of 100 for frame 9's dark shares; measured again now by tools/front.py and tools/rays-at.sh they are 5.2 and 4.9. I cannot say where the earlier figures came from; the figures here are the ones measured in this step.)
- MEASURED in the file's masks: the stones' tops already carried a moss mask of 0.65 in frame 9; they drew dark, not green, under a wet mask of 0.8. With the wet mask down the look draws them green-grey. (I found this only after try s10a, whose 2.5 moss changed nothing seen.)
- SEEN by me (no score), tries on a dirty tree: s10a (wider joints, no chips: four flat dark rectangles, 20.2 of 100 of the stones' pixels dark: worse), s10b (the paving flatter: fewer dark steps), s10c (the wet mask down: the tops green-grey), s10d = the frame (every corner knocked off: rounded in plan).
- Tests, none changed, each alone: tsc clean; stone 7, heart 13, crown 8, roots 8, held 4, heart-way 4, escape made 9: all pass. parts check reads as the lists give it. PARTS.json by id: 0 added, 0 removed, 42 changed since frame 9, 44 since main; 349 rows.
- Hosted bytes (du of dist after npm run build): 360,083,221 to 359,937,534 (145,687 fewer; 721,243 fewer than main's 360,658,777).
- The still: agent/heart-shape 9e15736ea (commitDirty false in its record), pictures/singles/heart-shape-frame-10-9e15736ea-heart.test-preview-1280x720-tick0-seed1936.png and .json, sha256 f2405fb772d2a9ba068f56383581165500f186b82bc201773b94c8fc76b926a4; the same bytes as try s10d. It differs from frame 9's in 168,926 pixels, x 180-1279, y 441-719.
- NOT BETTER / what I only believe: the stones are flat and 0.06 m thin, in one straight row, each an eight-cornered plate; S12's are thick uneven blocks set at angles with lit sides and bright moss. Mine carry the litter's leaves (its number is not mine to change here; thinning them on the stones alone needs a guarded change to the shared build.py). Their green is a grey-green wash, dim under the tree's shade. The paving in front still shows three or four big flat stones with dark joints: a reader may still count them as slabs.
- UNKNOWN: whether a reader counts three stepping stones or still eight slabs; whether the flatter paving reads worse from the walk; whether a leaf hangs over a knocked-off corner (not measured).
- Tools added: tools/try-stone-disk.sh (a try whose bake goes to the work disk, out/work/bakes), tools/rays-at.sh (rays through any bake folder, then the front's measures). The frame's bakes lie on the work disk (out/work/bakes, 5 folders); nothing new on the memory disk.
- Room at the end: 7471 MB work, 2580 MB memory disk (stills' lines 800 and 2,400).


## The asked larger pool: facts only (the deputy's note n4904, the lead's LLL2), written 7:20 PM MT, Dec 13, 2026

Nothing drawn, nothing baked, nothing changed in the site. Read: world/layout.json, config/look.json, src/world/inside.ts, src/scenes/heart/draw.ts,
two tests, main's built files (git archive of bd5306b05 into /tmp), and commit 3905bc9c by gh api (its message and its four patches; no fetch).

MEASURED by `tools/pool-facts.py <folder of main's heart stone set>` (its whole output, less the nine lines of the idol's cut roots, all clear at 0.92 m or more):

```
laid  x -1.10..1.20 z -44.20..-43.60 (2.30 by 0.60 m)
asked x -1.10..1.20 z -45.40..-43.60 (2.30 by 1.80 m)

LAYOUT SOLIDS (plan distance in m; under 0: overlap by that much)
  Passage wall, left                                       top y  0.90  laid   2.00  asked   2.00  clear
  Passage wall, right                                      top y  0.90  laid   2.00  asked   2.00  clear
  Passage landing                                          top y -1.00  laid   2.00  asked   2.00  clear
  Water at the foot of the steps                           top y -1.20  laid   2.60  asked   2.60  clear
  Chamber wall, run 1                                      top y  2.20  laid   1.60  asked   1.60  clear
  Chamber wall, run 2                                      top y  2.20  laid   1.50  asked   1.50  clear
  Chamber wall, run 3                                      top y  2.20  laid   2.58  asked   2.58  clear
  Chamber wall, run 13                                     top y  2.20  laid   2.68  asked   2.68  clear
  Chamber wall, run 14                                     top y  2.20  laid   1.60  asked   1.60  clear
  Chamber wall, run 15                                     top y  2.20  laid   1.60  asked   1.60  clear
  Fluted pier, near left                                   top y  1.80  laid   3.38  asked   2.42  clear
  Pier with roots, near right                              top y  2.20  laid   3.45  asked   2.53  clear
  Giant tree of the heart, root flare                      top y -0.10  laid   2.10  asked   0.90  clear
  Giant tree of the heart, trunk                           top y 22.00  laid   2.75  asked   1.55  clear
  Altar under the tree                                     top y -0.53  laid   2.00  asked   0.80  clear
  Idol                                                     top y  0.40  laid   2.55  asked   1.35  clear
  Roots round the idol                                     top y  0.50  laid   2.40  asked   1.20  clear
  Thick root across the altar front                        top y -0.50  laid   1.80  asked   0.60  clear
  Stepping slabs in front of the altar                     top y -0.94  laid   0.20  asked  -1.00  TOUCHES (overlaps)
  Fallen slab carved with ripple rings, near left          top y  0.00  laid   0.80  asked   0.80  clear
  Fallen fragment carved with ripple rings, near right     top y -0.40  laid   1.10  asked   1.10  clear

WALKER (body 0.40 m wide)
  way of area 8  [0, -2.2, -39.5] -> [0, -1.0, -41.3]: inside the laid sheet 0.00 m, inside the asked sheet 0.00 m
  way of area 8  [0, -1.0, -41.3] -> [0, -1.0, -41.6]: inside the laid sheet 0.00 m, inside the asked sheet 0.00 m
  way of area 8  [0, -1.0, -41.6] -> [0.3, -1.0, -44.0]: inside the laid sheet 0.40 m, inside the asked sheet 0.40 m
  way of area 8  [0.3, -1.0, -44.0] -> [-0.1, -1.0, -45.9]: inside the laid sheet 0.20 m, inside the asked sheet 1.43 m
  standing place [0, -1.0, -41.6] (3 s): from the laid sheet 2.00 m, from the asked 2.00 m
  standing place [-0.1, -1.0, -45.9] (10 s): from the laid sheet 1.70 m, from the asked 0.50 m
  way of area 9  [-0.1, -1.0, -45.9] -> [0, -1.0, -41.6]: inside the laid sheet 0.60 m, inside the asked sheet 1.80 m
  way of area 9  [0, -1.0, -41.6] -> [0, -2.2, -39.5]: inside the laid sheet 0.00 m, inside the asked sheet 0.00 m

BUILT FILES of /tmp/main-heart/public/models/heart/stone (corners no higher than y -0.50; plan distance of the nearest corner; corners inside)
  altar-under-the-tree                                       wet-wall-block-stone     laid  2.00 m (    0 inside, top y   nan)  asked  0.80 m (    0 inside, top y   nan)
  chamber-paving                                             wet-wall-block-stone     laid  0.00 m (  264 inside, top y -1.00)  asked  0.00 m (  595 inside, top y -1.00)
  chamber-paving                                             leaf-litter              laid  0.00 m (  128 inside, top y -0.94)  asked  0.00 m (  407 inside, top y -0.89)
  fallen-block-carved-with-ripple-rings-before-the-passage-w ripple-ring-carved-stone laid  0.00 m (  249 inside, top y -0.50)  asked  0.00 m (  258 inside, top y -0.50)
  fallen-fragment-carved-with-ripple-rings-near-right        ripple-ring-carved-stone laid  1.09 m (    0 inside, top y   nan)  asked  1.09 m (    0 inside, top y   nan)
  fallen-slab-carved-with-ripple-rings-near-left             ripple-ring-carved-stone laid  0.89 m (    0 inside, top y   nan)  asked  0.89 m (    0 inside, top y   nan)
  ferns-on-the-paving                                        fern                     laid  0.00 m (  216 inside, top y -0.71)  asked  0.00 m (  216 inside, top y -0.71)
  giant-tree-of-the-heart-root-flare                         bark-of-the-heart-tree   laid  2.05 m (    0 inside, top y   nan)  asked  0.85 m (    0 inside, top y   nan)
  orchids-at-the-foot-of-the-tree                            vine-leaf                laid  1.31 m (    0 inside, top y   nan)  asked  0.11 m (    0 inside, top y   nan)
  orchids-at-the-foot-of-the-tree                            orchid                   laid  1.34 m (    0 inside, top y   nan)  asked  0.14 m (    0 inside, top y   nan)
  roots-of-the-tree-down-its-trunk-and-over-the-altar        bark-of-the-heart-tree   laid  1.56 m (    0 inside, top y   nan)  asked  0.55 m (    0 inside, top y   nan)
  stepping-slabs-in-front-of-the-altar                       wet-wall-block-stone     laid  0.23 m (    0 inside, top y   nan)  asked  0.00 m (  248 inside, top y -0.94)
  stepping-slabs-in-front-of-the-altar                       leaf-litter              laid  0.13 m (    0 inside, top y   nan)  asked  0.00 m (  788 inside, top y -0.93)
  thick-root-across-the-altar-front                          bark-of-the-heart-tree   laid  1.81 m (    0 inside, top y   nan)  asked  0.61 m (    0 inside, top y   nan)

SHAFT "Open sky over the heart": through [2.5, 9.0, -45.0] along [-0.421, -0.902, -0.1], starts 12.0 m behind, cone half angle 15.82 deg (half width 3.4 m); its middle line meets the floor at x -2.17, z -46.11
  pencil of light on the floor (share of the gaps 0.5 or more): middle x -2.17, z -46.12; x -2.72..-1.62, z -47.28..-44.96; 2.15 m2; from the laid sheet 1.15 m, from the asked 0.53 m; of the asked sheet it covers 0.00 m2, of the laid 0.00 m2
  pencil of light on the floor (share of the gaps 0.5 or more): middle x 2.77, z -46.12; x 2.34..3.22, z -47.16..-45.06; 1.63 m2; from the laid sheet 1.65 m, from the asked 1.17 m; of the asked sheet it covers 0.00 m2, of the laid 0.00 m2
  the laid sheet: mean share of the gaps over it 0.000, most 0.002
  the asked sheet: mean share of the gaps over it 0.000, most 0.012
```

What I read and how:
- The asked sheet's x span: 3905bc9c changes no size (its own message: "the layout's row is not moved or resized"; its test expects size [2.3, 0.02, 0.6]). I took the
  row's own x span, -1.10 to 1.20 (world/layout.json line 6975 on), and z -45.4 to -43.6 as the deputy's note gives it. BELIEVED, not told.
- MEASURED: the asked sheet overlaps the layout's "Stepping slabs in front of the altar" (line 6956 on; x -1.20..1.40, z -45.60..-44.40) by 1.00 m in z over its whole
  x span; main's built stones there have tops at y -0.94, 0.05 m over the sheet's top (y -0.99).
- MEASURED: the walker's way in runs 1.83 m inside the asked sheet (0.60 m inside the laid one), the escape's way 1.80 m (0.60 m). The standing place at
  [-0.1, -1, -45.9] (10 s) lies 0.50 m beyond the asked sheet's far edge (the body's edge 0.30 m); the one at [0, -1, -41.6] 2.00 m.
- MEASURED: on main the built "Fallen block carved with ripple rings before the passage wall" (dressing, no row of the layout; x -1.77..-0.70, y -1.02..-0.26,
  z -44.25..-43.23) already stands in the laid sheet's left end (x -1.10..-0.70 over its whole depth), with ferns on it (216 corners up to y -0.71).
- The shaft: one in the heart ("Open sky over the heart", fires of area 8). Its floor share is worked out from config/look.json (inside.shaftAlongByFire line 113,
  shaftSplitByFire line 377, openSkyByArea line 504) by the formulas of src/world/inside.ts (splitShareAt, crossShareAt, crownCutOf), on a 0.02 m lattice of floor
  points in numbers only. NOT counted: the shadow of any shape (crown, trunk, wall), the cone's soft rim. UNKNOWN: what a drawn frame shows of it on the floor; none was drawn.
- Two standing tests prove each of the heart's waters is drawn at the layout row's own place and in its shape: src/scenes/heart/heart.test.ts line 70
  (`drawnNow.filter(water)` equals `greyWaters.map(builtWaterOf)`) and tests/scenes/hero-heart-water.test.ts (its header and its each-name case). A larger drawn sheet
  with the layout untouched fails them. I loosen none; my answer to (e) is no as asked.
- The right-hand frame (n4859): two try bakes (rf-a, rf-b) were made before n4904 arrived; nothing of them is committed. After n4904's rule (JJJ3) I start no bake until the deputy's yes.


## Stopped at three rounds; the sheet's fields (the deputy's notes n4916 and n4918, the lead's NNN4 and OOO4), written 7:24 PM MT, Dec 13, 2026

Frames 7, 8, 9 and 10 are four rounds on the judged view (heart.test) with no sheet that I know of holding main's own still and a fresh reader's read.
I stop: no bake, no draw, no maker run until the deputy's written yes names the one run.

The line: agent/heart-shape, cut from main at bd5306b05 (git merge-base, read locally; no fetch), head 9e15736ea. Every commit it has ahead of main, by title, oldest first:

- 530ba217f heart shape round, frame 1, a try: the ends of wall run 15 and of the left passage wall broken lower
- 67e8fd85f heart shape round, frame 2, a try: the low boughs fork and end higher, out of the judged view's top
- a15a1ea69 heart shape round, frame 2: one number of the record put right (the frame's top at the far wall is 4.8 m over the floor, not 4.5)
- 0690c83d4 heart shape round, frame 3, a try: the altar's body up to its cap's face with broad rings; the thick root down at its ends, rebaked without the unlaid tone
- 310f729ed heart shape round, frame 3: one number of the record put right (the altar had 49 of 100 of its front before, not 50)
- ccbf69aac heart shape round, frame 4, a try: the paving's stones close and level under the stepping slabs, its joints dark and not black; the slabs' sides seen; slabs baked from main's shapes by the named setting
- 755d92c46 heart shape round, frame 5, a try: the fallen block at the left a broken slab, wider than high and steeper, with seven rings; baked from main's shapes by the named setting (no unlaid tone); one file in both sets; tests unchanged
- f9e755a92 heart shape round, frame 6, a try: the fluted pier at the left of whole courses with five broad channels, and the slab at the left edge mossed with four rings; baked from main's shapes by the named setting (no unlaid tone); two files in both sets
- 5a19fcfe9 Heart shape round, frame 7, a try: the low boughs and their leaves back into the top of the judged view, on both sides of the trunk
- 0938af961 Heart shape round, frame 8, a try: the near block at the left edge back in the judged view as a mossed frame
- 9cc93233d Heart shape round, frame 9, a try: the tree a near-straight barked trunk with a few fat roots
- 9e15736ea The heart shape round, frame 10, a try: three low rounded mossy stepping stones and a flatter paving round them

The stills (report line agent/heart-shape-report, each PNG as drawn beside its record, unedited):

- pictures/singles/heart-shape-frames-1-and-2-a15a1ea69-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit a15a1ea69, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-1-530ba217f-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 530ba217f, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-main-bd5306b05-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit bd5306b05, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frames-1-2-and-3-0690c83d4-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 0690c83d4, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-4-ccbf69aac-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit ccbf69aac, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-5-755d92c46-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 755d92c46, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-6-f9e755a92-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit f9e755a92, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-7-5a19fcfe9-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 5a19fcfe9, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-8-0938af961-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 0938af961, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-9-9cc93233d-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 9cc93233d, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree
- pictures/singles/heart-shape-frame-10-9e15736ea-heart.test-preview-1280x720-tick0-seed1936.png (record: the same name, .json): commit 9e15736ea, view heart.test, tier preview, tick 0, seed 1936, 1280x720, clean tree

Told to the deputy under n4916 (runs today that no note named singly; MEASURED from file times, Mountain Time, Dec 13): 33 bakes between 5:07 and 7:10 PM
(logs /tmp/bake-*.log; 7 bake folders kept under out/work/bakes, 247 MB), 24 preview stills (20 tries under out/work/tries, 4 frame stills under out/work/stills),
16 ray passes (Blender, an id buffer, nothing drawn; out/work/measure-shape/id-*.npz). None removed.

The right-hand frame (n4859, way 2), where it stands, tries only, nothing committed:
- The bake worktree (agent/heart-shape-bake, head c78dfce07) is DIRTY: a second entry of claspRoots in the heart's stone-shapes.json, and in the shared
  pipeline/blender/roots/build.py two guarded keys of build_clasp_roots (`startRad`, `masks`; an absent key: as before). MEASURED for `startRad` alone (bake rf-a against
  r10-one): the other 86 files byte for byte the same. NOT MEASURED yet for `masks`: no bake has run with it.
- SEEN (tries rf-a, rf-b at the judged view, beside S12): three fat roots at the wall's end fill the right edge (MEASURED 9.2 of 100 of the frame, columns 1137 to 1279,
  the whole height) but draw bright and flat: mean colour 117, 105, 79 in "Cracked grey root bark" (rf-b), pale orange in "Hanging root curtain" (rf-a); S12's right
  frame is dark (32, 32, 20 over columns 1180 to 1279). Worse than main there as drawn. BELIEVED: the look's masks (wet, shut) on these roots would darken them
  (src/world/surfaces.ts: a surface loses wetDarken01 of its light where wet and hollowDarken01 where shut); not tried.
- The clone is clean again at 9e15736ea: the try's two files were moved to out/work/tries/rf-b-clone-copies/ (the same bytes as out/work/bakes/rf-b), the try's parts row kept there as parts.json.try.

## Three facts for the lead (note n4929), written 7:39 PM MT, Dec 13, 2026

No change, no draw, no bake, no maker run. Read from main bd5306b05 (ls-remote of the one ref), from the ray buffer
already kept (out/work/measure-shape/id-main.npz, main's 45 files, the layout's S12 camera) and from main's own still
already on this line. The counting code was run inline and is not kept as a file.

### 1. Above and behind the wall top
- MEASURED: no built file stands in 4.82% of the frame (rows 0..203). There main's still is mean (124,133,91), spread
  of brightness 25; S12 at the same pixels is (138,130,98), spread 50.
- READ: what is drawn there is the sky's dome, a shader: src/world/outside.ts lines 200-237 (SkyCrowns 201,
  crownCoverAt 208, skyDomeOf 220). Its numbers: config/look.json inside.openSkyByArea."8" (line 504), its crowns
  row (line 531): topUp01 0.2, lowShare01 0.3, softUp01 0.03, perTurn 40, farUp01 0.3, farPale01 0.5. The crowns of
  trees beyond the wall are a painted band of that shader, not models.
- READ: a parts row for far jungle in the heart: NONE (src/scenes/heart/parts.json holds no row for jungle, canopy,
  sky or anything beyond the wall; parts/PARTS.json, 348 rows, the same). The only such row is the gate's:
  gate.far-canopy (src/scenes/gate/parts.json line 507), built.
- The two read-only lines agent/scenes-far-heart-leafcolour and agent/scenes-far-heart-trunk are not main; UNKNOWN to
  me what they hold (not read).

### 2. The puddle
- READ: row heart.puddle-in-front-of-the-altar, src/scenes/heart/parts.json line 706, state "built", by code (no
  model file): a sheet of water from the layout row (world/layout.json line 6975), x -1.10..1.20, z -44.20..-43.60,
  top y -0.99. Not a stand-in. Its name says "first pass, unjudged".
- MEASURED: it lies INSIDE the frame: corners at (367,720) (1062,714) (1001,665) (401,669); columns 367..1061,
  rows 664..719, the lowest 56 rows, 3.53% of the frame.
- MEASURED: what covers it: nothing over 88.0% of it; the fallen block before the passage wall 7.9%; paving stones
  that rise through it 3.7%; ferns 0.4%.
- MEASURED: where it is uncovered main draws (50,47,33); paving in the same rows beside it (69,57,34). So it draws
  as darker paving. S12 at the same pixels (75,64,40).
- SEEN + MEASURED: S12's pool lies higher in the frame, about columns 470..890, rows 620..700, mean (120,97,56);
  main there (51,48,33).
- READ (the pool builder's words, commit 3905bc9c): "clear glass: about an eighth of its top mirrors, nothing
  shines, nothing floats, and no reader saw water".
- BELIEVED: why no pool shows: it is drawn, in frame and uncovered, but as clear glass over dark paving at the
  frame's foot, with no bright thing mirrored. Not tried.

### 3. The left pillar
- READ: layout row "Fluted pier, near left", world/layout.json line 6802: centre [-3.26,0.4,-47.56], size
  [0.9,2.8,0.9], basis ESTIMATED, "Placed from picture 12 by its solved camera, so it is not a check on that camera."
- MEASURED: as built on main (public/models/heart/stone/fluted-pier-near-left.glb): x -3.713..-2.806 (0.907 wide),
  y -0.986..1.794, z -48.019..-47.110 (0.909 deep). It stands where the layout says.
- MEASURED: the layout's front face projects to columns 66..211, rows 98..545 (145 px wide, 160 px a metre at
  7.23 m). Of that rectangle the pier is seen in 15.6%; "Chamber wall, run 15" covers 67.5% and the left passage
  wall 14.9%. The pier is seen only in columns 162..253 (2.67% of the frame), 7.7..8.7 m away.
- MEASURED: run 15 (layout line 6783, basis CHOSEN, centre [-2.028,0.6,-41.703], size [2.228,3.2,0.6], turned
  337.5; built x -3.16..-0.90, z -42.42..-41.01) stands 1.63..1.92 m from the camera and fills columns 0..203,
  rows 0..636, 8.04% of the frame. It is the big stone at main's left edge.
- SEEN (approved copy of S12, 1280 wide): the fluted pillar fills the left edge, columns 0 to about 210, its drums
  rows about 200..440, a mossy block above (columns 0..95, rows 75..185), cut by the frame's edge, with no nearer
  wall before it. Its right edge agrees with the layout's (210/211), as it must: the pier was placed from it.
- MEASURED: at the laid depth 210 px or more is 1.31 m or more, against 0.9 laid. UNKNOWN whether the painted
  pillar is wider or nearer: one picture cannot tell.
- READ: the camera row (line 7119): p [-0.301,0.225,-39.8], look_at [-0.175,0.179,-44.798], vfov 34.62; fit
  "MEASURED over 9 points: mean 55 px (2.0 percent of width), worst 100 px (3.7 percent) at wall top right of the
  trunk"; left pier foot and right pier edge placed from the picture, no check on it. heart.test takes "world/
  layout.json, the camera of S12" (config/showcase.json line 1208).
- UNKNOWN: the painting's own camera. It has none on record; only this solved one, 55 px off on average.
- MEASURED: the approved S12 and the planning-era file are the same bytes (blob 3db8c7c069d7); only the approved
  copy was opened.

## Pool's place and the plinth, for the lead (note n4941, ZZZ2 i and iii), written 7:48 PM MT, Dec 13, 2026

Reading and camera maths only: no change, no draw, no bake. Main bd5306b05, the kept ray buffer id-main.npz, main's
own still, the approved S12 (1280 wide). Code run inline, not kept as a file. Places SEEN in S12 are by eye, about
10 px either way.

### (i) Why the laid pool falls lower than the painting's
- MEASURED: laid sheet (centre [0.05,-1.0,-43.9], 2.3 by 0.6) projects to rows 667..717 at its middle, 3.8..4.4 m
  from the camera; S12's camera pitches -0.53 deg, 1.215 m over the sheet. One row there is 12 mm of floor.
- MEASURED, way A (S12 as it stands; the reader's box, columns 440..1000, rows 610..690, taken to the floor): the
  painted pool lies z -43.90..-45.16, 1.26 m deep against 0.60 laid, x about -1.0..1.3. Its centre [0.15,-44.53]
  is 0.63 m nearer the altar than laid and 0.10 m to the right. A 0.6 m sheet cannot fill those rows: centred
  there (0.55 m nearer the altar) it spans rows 632..671. (My own read of the box, 440..940 by 620..695: 0.51 m,
  1.12 m deep.)
- MEASURED, way B (puddle as laid): tilt alone: 1.94 deg down gives rows 626..674 (48 rows, not 80) and takes the
  altar's top edge from row 485 to 446 and the idol from 345 to 306. Place alone, to meet both edges: 1.86 m
  forward and 0.64 m down (eye 0.59 m over the floor); the altar's top then at row 379, the idol at 203.
- What else says which: SEEN in S12 the altar's front: top edge row about 485, foot about 570, columns 510..790.
  MEASURED laid, by S12's camera: rows 485/486 and 569/571, columns 498..795. They agree within about 12 px, so
  the camera is right at the altar. Idol SEEN (620,375), laid (644,345). Slabs SEEN columns 465..925, rows
  555..625, on the floor z -46.3..-44.7; laid z -45.6..-44.4 (rows 581..641).
- So the facts point at the layout, not at S12's camera: the painting shows the pool about 0.6 m nearer the altar
  and twice as deep, and the slabs about 0.3 to 0.7 m nearer the altar (up against its foot at z -46.2). The
  painted pool (z -43.9..-45.2) lies over the laid slabs' near part (z -44.4..-45.6). No value changed.
- UNKNOWN: the painting's own camera; the pool's true depth (the reader's edges are soft mud).

### (iii) The carved plinth under the tree
- READ: it is the row heart.altar-under-the-tree (src/scenes/heart/parts.json line 625; layout line 6880, kind
  "plinth", ESTIMATED, 1.65 by 0.47 by 0.8), state "built", by script,
  public/models/heart/stone/altar-under-the-tree.glb. Beside it, both built: heart.thick-root-across-the-altar-front
  (parts 666, layout 6937) and heart.stepping-slabs-in-front-of-the-altar (parts 686, layout 6956). No stand-in.
- MEASURED: built x -0.918..0.715, y -0.992..-0.535, z -47.005..-46.195: as laid. A whole block: seen straight on,
  91.1% of its front is closed by faces at z -46.28..-46.22. There is no hollow in the shape.
- MEASURED: it is in S12's frame: columns 503..789, rows 471..565, 1.59% of the frame. Its laid front (columns
  498..795, rows 486..570) shows: altar 50.0%, thick root 37.6%, paving 5.0%, orchids 4.6%, root flare 1.5%.
- MEASURED: one material only, wet-wall-block-stone; no ring-carved stone on it (the pier and the fallen block
  wear ripple-ring-carved-stone). SEEN: S12's plinth front bears carved rings.
- MEASURED: its front's masks: wet 0.64, open 0.43. READ: the shader (src/world/surfaces.ts lines 934-936, with
  wetDarken01 0.5 and hollowDarken01 0.45) then draws its colour times 0.47. Main draws it (54,52,41); S12 at the
  same pixels (88,77,51).
- BELIEVED: the reader's "dark hollow under thin slabs" is the plinth's own front, uncarved and darkened, under
  its paler top course and the root. The plinth stands; its carving does not. Not tried.

## S12's camera place and the near wall, for the lead (note n4954), written 7:57 PM MT, Dec 13, 2026

Reading and camera maths only: no change, no draw, no bake. Main bd5306b05. Built points from main's files
(/tmp/main-heart, git archive). Code run inline, not kept as a file.

### (a) Where the place comes from; is the wall laid
- READ: the camera's place is world/layout.json lines 7125-7129 (p [-0.301,0.225,-39.8]), in the cameras row of
  area 8 that opens at line 7118 (picture, line 7119; look_at 7130-7134; vfov 7135; fit 7136). The judged view
  takes it by name: config/showcase.json line 1208, "world/layout.json, the camera of S12".
- READ: whose choice: the plan's. The lines were last written by commit 1a99bcc39, "Kit draft", Dec 2, 2026 (git
  blame); the file's head says "written_by: A helper of the Desert/Swamp VR manager. Planning data, not the
  build." It is a camera solved from picture 12 over 9 points (fit line 7136). No builder has changed it since.
- READ: the near wall: "Chamber wall, run 15", world/layout.json line 6783, same commit, basis CHOSEN ("Picked in
  this step where the sources give a range, disagree or say nothing"), note empty; one of 15 runs, all CHOSEN,
  that ring the chamber. Laid by the layout: YES.
- MEASURED: built as laid (x -3.16..-0.90, z -42.42..-41.01, top y 2.2), 1.6..1.9 m from the camera.

### (b) How far each would have to differ (pillar free of the wall)
As it stands (MEASURED): run 15's edge at column 207; the laid pier face columns 64..211.
- THE WALL, camera as it stands (MEASURED): cut back from its passage end 0.33 m of its 2.28 m (edge at the pier
  face's left edge) or 0.51 m (edge out of the frame); or slid along its run away from the passage 0.31 m or
  0.46 m; or its top lowered from 3.2 m to 0.97 m over the floor.
- THE CAMERA, wall as built (MEASURED): 0.28 m to its right (0.31 m to put the wall out of the frame); the altar
  then stands 63 columns left of where S12 has it (447..744 against 510..790) unless the camera also turns. Or
  0.53 m forward along its aim (0.56 m); the altar's top then at row 498, columns 485..809 (S12: 485, 510..790).
  Moving back never frees it. Turning alone never frees it: wall and pier lie on the same sight lines.
- READ: the solve's own error is 55 px mean, 100 worst; the left pier foot was placed from the picture, so it is
  no check on the camera.
- SEEN: the painting shows no wall at all between the eye and the left pillar.
- BELIEVED: the layout (run 15, CHOSEN with no source) rather than the camera, because the altar agrees with S12
  within about 12 px where the camera stands. UNKNOWN: a small move with a turn cannot be ruled out by me.
- UNKNOWN: what a cut or slid run 15 would open to beside the passage mouth. MEASURED: the left passage wall
  covers a further 14.9% of the pier face, low (rows 350 down); its built top falls from y 0.9 to -0.95 toward
  the chamber.

## The altar: its look values, its masks, and what is written of its carving (note n4963), written 8:05 PM MT, Dec 13, 2026

Reading only: no change, no draw, no bake. Main bd5306b05 (ls-remote). Line numbers are main's: config/look.json,
world/*.json, src/world/surfaces.ts and tests are the same bytes on my line as on main (git diff, quiet);
src/scenes/heart/parts.json differs on my line, so its lines were read from main's copy (git show) and are the same
numbers (625, 666, 686, 706, 545, 525).

### A correction of my own (mail of 7:48 PM)
I wrote "one material, wet-wall-block-stone: no ring carving". That was read off the material's name alone and is
wrong as a statement of shape. READ: main's altar is baked from agent/scenes-far-bake 2e33eed2 (parts row's
script), whose recipe pipeline/blender/heart/stone-shapes.json line 620 cuts rings in its front as shape:
rings 4, pitchM 0.042, deepM 0.035, moss01 0.6, on face [2, 1], upM 0.17; with stoneMasks.shut01 0.45. What stays
true: it wears one surface, the wall's.

### (i) What gives the dark front
- READ: config/look.json line 1635 surfaces.wetDarken01 0.5 and line 1641 surfaces.hollowDarken01 0.45. Each is one
  number for every surface of the world, not a row's own (src/world/surfaces.ts line 936 and line 1715).
- MEASURED: the masks are in the altar's own file (COLOR_0: moss, wet, open), laid by the bake (the recipe above,
  through pipeline/blender/roots/build.py, masks, line 163 at 2e33eed2). Of the front as the eye meets it straight
  on, 51% is one shut, wet plate behind the rings (open 0, wet 1, z -46.260: colour times 0.23) and the rest open
  stone (times 0.88); mean 0.54. My "0.47" was the factor of the mean masks (wet 0.64, open 0.43).
- MEASURED: the surface wet-wall-block-stone (byName row, look.json line 3951) is named by 121 files of main
  (rough copies beside them): flooded 42 (dressed otherwise by its own wear row), heart 29, hall of roots 25, side
  room 20, boardwalk 4, escape 1.
- READ: the wear table's key is surfaces.wearByUnit.<unit>.<the name the file gives> (line 1702; src/world/index.ts
  line 523; src/world/surfaces.ts wornName, line 1917): by unit and name, not by file or part. A heart row for the
  wall stone would dress all 29 heart files. The altar alone: NO, unless its file names another material, and
  that is a bake.
- READ: a look row that reaches the altar alone already stands: surround.sideLightByPlace."Altar under the tree"
  (line 1188): surface wet-wall-block-stone, strength 2.2, colour [1,0.6,0.3]. Guards: tests/world/surfaces.test.ts
  line 2194 (the tree's way, colour and shade; strength over the near wall's 0.3 and no more than the tree's 2.2;
  easeM 0.5 or less); line 1754 (every row's notes); src/world/surfaces.ts lines 119-122 (strength 0 or more).
  Its own log: at 4.0 the altar's patch went 60/57/39 to 77/71/48 (S12 94/82/55); set to 2.2 with the tree's.
- READ: guards on a wear row: src/world/look.ts lines 559-571 (both names in byName, not itself, no chain, not
  empty); tests/world/flooded-walls.test.ts lines 30-46; src/scenes/heart/stone.test.ts line 113 (a file wears only
  surfaces the look holds).
- FOR THE LOOK BUILDER TO CONFIRM (BELIEVED by me, from reading): a heart wear row for the wall stone would take the
  two heart side-light rows off their stone (they light what "wears the surface the row names"), and
  tests/world/surfaces.test.ts lines 2124-2129 expect that name; whether any test bounds a byName colour; what the
  altar's light at more than 2.2 does to the tree.
- UNKNOWN: whether look values alone reach (88,77,51). Not drawn.
- MEASURED from stills already on the report line (nothing new drawn; my frames 3 and 10, not landed): they bring
  the body up to the cap's face with four broader rings; the eye then meets the shut plate over 26%, mean factor
  0.72. The altar's laid front rectangle: main (66,64,48), frames 1-3 (74,72,56), frame 10 (74,73,56), S12
  (89,77,52).

### (ii) What is written of a hollow or a ring carving on the altar
- READ: world/inventory.json line 3470: "material": "block stone with a ripple ring on its front and cracked top
  slabs".
- READ: world/inventory.json line 4962: "The same ring carving also appears on the 2 plinths, the retaining wall,
  the altar front, 2 fallen pieces in the heart, and the inside face of the round door."
- READ: world/inventory.json line 3697: "left_dark": "Nothing; it lifts the altar front."
- READ: kit/04-LOOK.md line 35: "ripple rings cut by hand ... Gives it away: smooth modelled faces; carving that
  looks stamped."
- READ: silent: the parts row (src/scenes/heart/parts.json line 625 on) and the layout row (world/layout.json line
  6880 on: "1.65 wide, 0.47 high"). No file names a hollow in the altar.

## The heart's near wall: who reads it, the three ways, the painting (note n4967), written 8:13 PM MT, Dec 13, 2026

Reading and counting by code only: no change, no draw, no bake, no trial of the wall or the camera. Main bd5306b05
(ls-remote). Line numbers are main's. Sight lines were cast by code over the layout's boxes (inline, not kept);
built heights from main's files (/tmp/main-heart); the judged view from the ray buffers already on disk.

### (i) Who reads "Chamber wall, run 15" (world/layout.json line 6783)
- READ, collision: src/scenes/logrun/blockout.ts line 317 makes every thing of kind wall a walk solid (a turned box,
  line 161); the heart hands it in by src/scenes/logrun/takes.ts line 215; src/walk/state.ts line 862 stops the
  body at it (line 160: one ground for all units, so the escape meets the same box).
- READ, the film's capture: src/capture/walked.ts line 110 hands the ground's solids on with every frame.
- READ, drawing: the built file public/models/heart/stone/chamber-wall-run-15.glb (parts row, heart parts.json
  line 525), baked into the layout's box. No dressing of main sits on run 15 (models.json, dressing: 6 rows, none
  near it; MEASURED from their boxes).
- READ, tests: src/scenes/heart/heart.test.ts line 62 (drawn at the layout's size and place; tests/scenes/checks.ts
  190-222) and line 149 (the walk); src/scenes/heart/stone.test.ts line 123 (the file in its thing's box, no more
  than proudM 0.15 m out of it or short of it), line 239 (the smaller sets), lines 289-296 (the mean of the 15
  runs' centres gives the inward side for the ring test of runs 5-11); tests/scenes/hero-waters.test.ts 77-78 (the
  heart's path walked); the parts check (tools/lib/parts-core.mjs 164-172).
- READ: config/look.json and config/showcase.json do not name run 15 (0 hits).
- MEASURED, judged views: heart.test alone. S09 and S10 look through the far door but their sight lines past the
  way in's left corner stay at x > -0.77 where run 15 begins at x -0.88; 12b looks away; S13 (escape.test,
  escape.walker) stands in the hall of roots, 26 m off behind walls. whole.film: the take passes it both ways.
- READ, the escape: its path runs back through this chamber and passage (area 9 path: [-0.1,-1,-45.9] ->
  [0,-1,-41.6] -> [0,-2.2,-39.5]); for 4.3 m the walker faces the way in with run 15 ahead on his left.
- UNKNOWN: whether the light builder's shafts or shadows read it; I did not open its code.

### (ii) The three ways
- MEASURED, all three: the walk is untouched. The path's centre line passes 0.88 m from run 15 as laid (0.68 m
  beside a 0.4 m body); cut 1.19 m, slid 1.17 m, lowered 0.88 m. A 0.97 m wall still stops the body (step rise
  0.25 m). No floor changes.
- READ, all three: each is more than proudM 0.15 m, so stone.test.ts line 123 is red until run 15's file is
  rebaked into the new box (full set and the smaller sets), with its parts rows.
- CUT BACK 0.33 m: overlap with the left passage wall 0.176 -> 0.007 m2 (still touching in plan); run 14's joint
  as it is; the mean of the centres moves 0.011 m. From the walker's eyes at four places in the chamber (eye y
  0.65), of the face it now shows: 3-4% opens to nothing, 8% to the left passage wall, 1-2% to the passage roof's
  end, 1% to the flooded room's roof slabs.
- SLID 0.31 m: the same opening, and it goes 0.31 m into run 14 (overlap 0.071 -> 0.238 m2); the mean moves
  0.021 m. Touches more than the cut.
- TOP LOWERED to 0.97 m: nothing changes in plan (no joint, no mean), but the walker (eyes 0.68 m above its top)
  sees out over it: about 30% of its former face opens to nothing and 12-16% to the backs of the side room's
  walls (7a: "Cell wall, right of the camera", "Jamb, right of the camera", "Side passage wall, south").
- MEASURED, built: the left passage wall's top steps down over its last 0.6 m (y 0.89 until z -41.0, then -0.09,
  then -0.94 at z -41.6); run 15's end stands over just that stretch (z -41.55..-41.0). A cut or slide uncovers
  that notch, 0.30 m wide.
- MEASURED, the judged view with run 15 wholly away (ray buffer on disk; the most any way can show): it covers
  8.04% of the frame; behind it the left pier 52.3%, run 11 13.5%, nothing 12.6%, moss on the wall 8.5%, low
  boughs 7.5%, the fallen ring block 2.1%, ferns 1.9%.
- BELIEVED: the lowered top touches the fewest readers and is the worst for the eyes; of the two that keep the
  ring's height the cut touches fewest. Sight lines are of the layout's boxes, not of a drawn picture.

### (iii) The painting
- SEEN (references/approved, SR3 12 Heart Fix, opened once, whole, unmarked): no wall stands between the eye and
  the left pillar. The pillar is the nearest standing thing at the left edge; before it lie only a fallen ring
  block and ferns; beside and above it the far curved wall and the trees show.
- UNKNOWN: a dark sloped sliver in the very top left corner; I cannot tell whether it is the pillar's cap or
  something nearer.
