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
- Heads: agent/heart-shape 0690c83d4b7ad731873bad37989659dabc18380d; agent/heart-shape-bake f15ea568fa4f23640e7e33fa12b86971d6fef45b (the named setting), 6eabeeea41e21010ad908feb8cf50648323602c0 (the shapes; the bake).
- THE TONE'S FACTS, for the lead: wallGrowth.rootTone (take 58) gives every root of the heart's stone bake a tone a point, the attribute _TONE. MEASURED on the thick root as the bake head made it: 0.56 to 1.85; positions, normals and masks as main's. No file with it was ever laid on main; main's page tones any mesh that carries it (READ: src/world/outside.ts, src/world/surfaces.ts TONE_ATTRIBUTE). Files of the bake head that carry it: the thick root, the wall's moss and roots, the pier's clasp roots. Only the thick root is laid here, without it.
- TERM 1 (a named setting in the committed recipe): stone-shapes.json `leftOutOfThisBake.keys` = ["wallGrowth.rootTone"], with its note; stone.py hands the hall's script the shapes without those keys (a file in a folder of the system's own for the run; a path that names no key stops the bake). The hall's script pipeline/blender/roots/build.py is untouched (sha256 112448588c8aa2d4... as before). The numbers of wallGrowth.rootTone stand as they were: take the setting out and the tone is baked again.
- TERM 2 (two runs, the same bytes), MEASURED: two runs of 6eabeeea write the same bytes in all 88 files. Sums (sha256): thick-root-across-the-altar-front.glb 81,784 B 9cff37bc32fa47138e9d1c995780e1232bff86703e9b017ddbfb38c3a788565f; rough 35,456 B e8801297e3ed9830c40f784e32416c9dfd6b407e2037db2248a4c04ffe81450f; altar-under-the-tree.glb 149,144 B a0f22d81aebc7c11ac0112c2b31ae651cd98591442f91774bd8f29b33c95d49d; rough 59,620 B 075cded0fdc71a1401e1660aedf38ac8e7dd15ff39543ea6ddb0eb4ab191eca0; tables f5dee69053c9031480396ec1875dfc8ab0e044f2a33e7aefac8d34bfcfb81471, rough 864a75f2efddff30a670d0a07dfd4f4d6393692f14f199451442c8a6533fdf43.
- TERM 3 (attributes by code), MEASURED: main's thick root and altar, both sets: COLOR_0, NORMAL, POSITION, TANGENT, TEXCOORD_0. This frame's four files: the same set, no _TONE. (The bake head before the setting: the root had _TONE as a sixth.)
- TERM 5: the pier's clasp roots and the wall's moss and roots are not laid. MEASURED: with the setting and the shapes of before, those two and the thick root come out byte for byte as main's files, both sets.
- DID, the altar (stone.faces ^Altar): cap.backM 0.03 to 0.006; proudM -0.004 to 0 (new); blockM 0.4-0.7 to 0.5-0.6; rings upM 0.17 to 0.175, pitchM 0.042 to 0.056, deepM 0.035 to 0.045, moss01 0.6 to 1; jointM 0.012-0.03 to 0.004-0.01; edgeM 0.02-0.05 to 0.006-0.012; brokenM 0.14 to 0.06.
- DID, the root (tree.lying): strands [[0.95,1],[0.45,0.9],[0.4,0.8]] to [[0.95,1],[0.5,0.7]]; courses valley, fall, valley to valley, valley; valleyPower 2.2 to 10; humpFrom01 0.2 to 0; humpTo01 0.9 to 0.88; lowRadius01 0.55 to 0.3; end01 0.5 to 1.
- WHY, READ and SEEN in tries: the body stood 0.03 m and more behind the cap's face and was drawn black in the cap's shade (so the reader's "thin slab" is the cap alone); a ring is cut in cells of the set's ringCellM (0.024 full set), so rings 0.042 apart had under two cells each.
- TRIES (each baked to the memory disk and drawn at heart.test, one job at a time, room read first; not kept, not handed in; the drawn tries lie in out/work/tries on this machine only): a) three courses of small blocks, body 0.03 back: the middle black. b) the same, body up to the cap's face: courses read, rings lost. c) narrower joints: the same. d) one course of three stones, rings 4 at 0.056: rings faint, a corner broken open as a black hole. e) brokenM 0.06, moss01 1, deepM 0.045: rings read; the root a U of two like ends. f) humpTo01 0.88, second strand lower: the one laid. MEASURED: the laid files are the bytes of try f, and the still of the clean tree is the bytes of try f's still.
- MEASURED by rays, the altar's front (x 498-796, y 485-572): before (frames 1 and 2): altar 50 of 100, thick root 37, paving 6, orchids 5. After: altar 67, thick root 24, orchids 5, paving 3. The altar 2.15 percent of the frame, x 501-793, y 470-566.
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
