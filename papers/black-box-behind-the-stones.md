# The black box behind the heart's stones (stone.backM): a paper, said and not done

Written 8:38 PM MT, Dec 12, 2026 (the clock read in this step), by heart_shape_builder, on the deputy's note n4797: "from the scripts and the tables alone ... no bake and no lay". Nothing was baked, laid or drawn for it, and no made file's bytes were opened.

READ for it: `pipeline/blender/roots/build.py` and `pipeline/blender/heart/stone-shapes.json` at the bake branch's head 26aed3d7b (the script's sha256 112448588c8aa2d4..., as main's round found it); `world/layout.json`; `public/models/heart/stone/models.json` and `rough/models.json` at agent/heart-shape f9e755a92. The table of numbers below is printed by `tools/core-rows.py` of this branch (it reads those three files and nothing else). Where a line leans on a still or a try of an earlier frame, it says so.

## 1. What it is (READ)

- After a solid's stones are laid, the script lays ONE plain box into the same file: the solid's own box drawn in by `stone.backM` on all six sides (build.py line 455), with the masks `stone.behind.masks` (0, 1, 0: no moss, wet, fully shut: the look draws it black). Line 464's own words: "what is seen between the blocks is the same stone, deep in its joints: shut, wet and bare".
- Under a broken top it ends lower (line 459: by brokenTop.deepM + keepM); under a wall's broken top course it ends under that course, and each stone kept there has a back of its own drawn in by the same number (lines 431 to 436); under a broken wall end it is cut back (lines 445 to 453).
- The key `stone.behind.clearM` (the gate's take 47, lines 456 to 458) sets the box further back on the solid's thin way alone. The heart's shapes do not name it.
- The number is read from `stone` alone, never from a solid's own rule (`of`): lines 431, 433, 455, 457, 462 all read `ST['backM']`. It is 0.06 in the heart's shapes (line 56). Every unit has its own shapes file with its own `stone.backM` (roots, flooded, gate, escape: each 0.06): the heart's number governs the heart's files alone.
- How far a seen face can stand behind its solid's box (lines 104 to 138): on the thin way the stone is set back by up to -proudM[0] (and by cap.backM under a cap); a face leans in by up to leanM; every point is moved by up to wearM either way; a ring is cut deepM further in (added to those); a channel is a clamp at deepM (it does not add to the lean); a knocked corner goes in by up to chipM, a broken edge by up to brokenM. Where the sum passes backM the bed of the cut lies BEHIND the box's face, and the box's black face is what is drawn.

## 2. Which laid files it governs

- The stone script lays the 32 solids `only` names. Each is one file in each set. The tables hold 43 parts each; the other 11 (the fallen block before the passage wall, the ferns, the tree's two files, the moss and roots on the wall, the orchids, the roots down the trunk, the idol's roots whole and cut, the clasp roots, the thick root) are made by other makers and hold no such box.
- Of the 32, 31 hold a box now: the six steps and the passage landing (7), the chamber paving (1), chamber wall runs 1 to 15 (15), the two passage walls (2), the passage roof (1), the fluted pier and the pier with roots (2), the altar (1), the fallen slab at the left and the fallen fragment at the right (2). The stepping slabs hold none: they are 0.06 m thick, under twice 0.06 (line 464 draws a box only where it has a size).
- The fallen block of frame 5 has a maker of its own (`build_fallen_block`) and no box behind it: its rings could be laid 0.06 m deep.

## 3. How deep a cut each frame wanted, and what stands before the box

Numbers in metres. "Before the box" = set-back + lean + wear at their utmost (for a channel: set-back + wear). "Room" = 0.06 less that.

| Frame | Solid | Cut laid | Cut wanted | Before the box | Room at 0.06 |
|---|---|---|---|---|---|
| 1 | wall ends | none | none (the script already cuts the box back under a broken end) | - | - |
| 2 | boughs | not stone | - | - | - |
| 3 | altar, rings | 0.045 (was 0.035) | about 0.06, as the fallen block has (BELIEVED; no deeper try was drawn in frame 3) | 0.004 + cap 0.006 + lean 0.02 + wear 0.02 = 0.050 | 0.010 |
| 4 | paving, stepping slabs | none | none; the box itself was seen through the joints, 0.06 m under the floor (MEASURED by rays in frame 4, in its note) | - | - |
| 5 | fallen block | 0.06 | 0.06 | no box | - |
| 6 | fluted pier, channels | 0.045 | 0.07 (main's) to 0.095 (tried) | 0.006 + wear 0.02 = 0.026 | 0.034 |
| 6 | slab at the left edge, rings | 0.034 | 0.045 (main's) to 0.06 | 0.04 + lean 0.02 + wear 0.02 = 0.080 | none |

- SEEN in frame 6's tries (stills, not this paper's reading): channels 0.095 deep drew as black bars on the pier's middle course and not on its top 0.5 m, which is where the box ends under the broken top (0.45 + 0.06): the bars stand where the box stands. At 0.05 one black slot; at 0.045 none. The slab's ring at 0.045 drew as a black line in steps; at 0.034 none.
- The slab's set-back is the stone's own `proudM` (-0.04 to 0.02): its rule names none. That is 0.04 of its 0.06 gone before any ring is cut.

## 4. What value would have let them through

| Cut | Needs backM over (all at their utmost) |
|---|---|
| pier channels 0.07 | 0.096 |
| pier channels 0.095 | 0.121 |
| altar rings 0.06 | 0.110 |
| slab rings 0.045 | 0.125 |
| slab rings 0.06 | 0.140 |

- One number for all of them: 0.14. With the lean and the wear at half (BELIEVED the common case; the tries bear it out for the pier: 0.05 struck once, 0.045 never): about 0.12.
- A ceiling (READ): at 0.15 the box is gone from every solid 0.3 m thick: the six steps, the landing, the paving and the slab; their joints would then open onto nothing. At 0.14 those boxes are 0.02 m thick.

## 5. Which files' bytes would move

- Every file that holds a box: the 31 named in part 2, in both sets (62 files), and their rows in the two tables (sha256; the byte counts by a few bytes at most, BELIEVED: the box keeps its 24 points and 12 triangles). Then the sums of `parts/PARTS.json` for those parts.
- Not moved: the stepping slabs, the 11 other parts in both sets, every other unit's files.
- No test's reading changes that I can find (BELIEVED: `stone.test.ts` holds each file's bounds to its box, and the black box lies inside).
- What else would change in the picture, BELIEVED and not tried: every joint of every wall, pier and floor of the heart would show the box 0.08 m further in; within backM of a solid's rim a joint looks past the box's edge (faces that are not seen are not made), and that band grows from 0.06 to 0.14 m; the kept stones of the walls' broken top courses get thinner backs. This is main's bytes for every stone of the heart, hence the lead's word.

## 6. Other ways the scripts hold (said, not done)

- a. The slab alone, shapes only, backM as it is: give its rule a `proudM` of its own (as the altar has -0.004 to 0). Its rings would have 0.036 m more room: 0.045 would then stand 0.049 before lean and wear. Two files move (the slab in both sets). I saw this only while writing this paper; it was not in frame 6.
- b. The pier alone, shapes only: its wear (0.02) is what is left to take; at 0.005 the channels could go to about 0.05. Small.
- c. `stone.behind.clearM`: the thin way only, and for every solid of the heart; the pier's channels on its two other faces would not gain. Most of the 31 files move.
- d. A key of the solid's own in the shared script (the rule's `of` naming its own backM; an absent key as before, so every other file of every unit keeps its bytes): then only the pier and the slab move (4 files). It is a change to `roots/build.py`, which the hall of roots shares: not mine without a word.

## 7. What I do not know

- Whether other cuts of the heart stand behind the box now. By the numbers alone they may: the pier with roots has channels 0.08 deep, the passage walls 0.1 (worn to less in patches), run 15's end 0.07, the wall rings of runs 5 to 11 are 0.05 with up to 0.044 before the box. The altar's rings of frame 3 (0.045 with up to 0.050 before the box) and the slab's of frame 6 (0.034 with up to 0.080) pass 0.06 too if all stands at its utmost; none drew black in frame 6's still for the slab (MEASURED there: no pixel of it under 12 of 255), and the altar I did not check for it. I have not looked for it in the files or the stills (the word was scripts and tables alone).
- How the joints would read with the box further in. No bake, no still.
- Whether deeper channels and rings would lift a reader's line at all: in frame 6 the left side's tone hardly moved.
