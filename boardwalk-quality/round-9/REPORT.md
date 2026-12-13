# Boardwalk: shelf fungi at the deck's edge (a try), and the moss on the left trunk tried and taken back out

No kit sentence is bent and no test on main or of the rounds before is changed (MEASURED: tests changed by additions only, three added at the end of src/scenes/boardwalk/weather.test.ts). One thing to name for the lead's ruling: the part `boardwalk.bracket-fungus` is named "Bracket fungus on the trunks" in src/scenes/boardwalk/parts.json, and its file now also holds ten shelves that grow from the deck's wood, made by a step of this unit and not by the bake its row names. That row is not edited.

Written 8:40 PM MT, Dec 12. Head of agent/boardwalk-quality: 53c62e6596ecba575022f8b2aefd9d46fd2209f0 (MEASURED by git ls-remote). Base: main 8f77a8ff6e78805de4325f560918f555af3e98d4 (the newer main bd5306b05 is not merged, by n4752).

## The fault taken

Of what counts from boardwalk.test beside its picture (STATED, n4657): "the fallen branch and shelf fungi" and "the mossy trunk at the left". Before this round no shelf fungus could be seen at the deck in either view; the trunk at the left carried little moss on the side the walker sees.

## What changed, in ten lines

1. pipeline/blender/boardwalk/grow_fungi.py with grow_fungi.json (take 1, seed 2012; no bpy; this unit's own step): it reads bracket-fungus.glb as the bake laid it and appends one shape, `boardwalk.bracket-fungus:shelves-at-the-break`, in the same surface (bracket-fungus), with a tone a point (`_TONE`).
2. Ten shelves: four at the right ends of the deck's rows, three on the far edge of the last board and one a tier lower on the beam's end, two at the torn left ends. Each is a half disc 10 to 24 cm wide and 0.6 to 0.78 of that out from the wood (the numbers' file), lobed at its rim, ringed in zones: dark at the wood, palest at the rim.
3. The laid shape of that file keeps its bytes: the sha256 of its stretch of the buffer is 42f75c9e…a9da0c7 before and after (MEASURED by the step's own print and by the first added test).
4. The file written: 9,220 triangles (4,800 laid and 4,420 grown), 406,668 bytes (225,784 as laid), sha256 f33c299b5507d49481379078b4971250592f1f9f3818b0c1e44a9b4d18ca2dac. Run twice: the same bytes. Run on its own output: it refuses (MEASURED).
5. The row of public/models/boardwalk/models.json for that file (triangles, bytes), by the step's own --table.
6. Three tests added (describe "the shelf fungi grown at the deck's edge"): the laid shape first and unchanged with one toned shape added, as the table has it; every shelf grown out of a face of the deck's wood, standing out over the water's side, none lying on the boards' top; every shelf ringed inside the step's bounds. With the laid file put back all three fail (MEASURED; the file was then restored and the tree is clean).
7. Lines appended at the end of pipeline/blender/boardwalk/RECIPE.md and one row added to ASSETS.md.
8. parts/PARTS.json by npm run parts, as commits of its own. Counted by name at the fungi's commit: 19 sums changed of 1,343, namely the sum of public/models/boardwalk/models.json under 18 parts of the boardwalk (bed-under-the-boardwalk, boardwalk-bend-1, boardwalk-bend-2, boardwalk-last-run-to-the-break, vine-curtain-across-the-boardwalk, fallen-branch-across-the-planks, loose-plank-standing-on-end-at-the-break, snapped-posts-at-the-break, near-trunk-left-of-the-break, near-trunk-right-of-the-break, trunk-boardwalk-left, trunk-boardwalk-right, canopy, lianas, hanging-moss, reeds, bracket-fungus, torn-planks-at-the-break) and the sum of bracket-fungus.glb under boardwalk.bracket-fungus. No other row.
9. The moss try (below): two commits in, two commits out. The head's tree is the fungi's tree: git diff e8813c76 53c62e65 is empty (MEASURED).
10. Not touched (MEASURED by git diff against the round before): world/layout.json, config/, src/world/, src/core/, src/walk/, src/creatures/, tools/, kit/, references/, every other unit's folder, the look's sheetTint and mossColour.

Commits: fbcbd33b the fungi; e8813c76 the register; 645ec1f3 the moss try; 59485c36 the register; 5cf01aa2 the moss try taken back out (a revert, nothing removed from the history); 53c62e65 the register.

## The moss on the left trunk: tried as allowed, no gain, taken out of the head (said plainly)

The yes of n4794: "COLOR_0 only on that one shape, every other shape's bytes kept and shown kept". pipeline/blender/boardwalk/moss_trunk.py (in the history at 645ec1f3) raised the red of COLOR_0, the look's mask of where moss gathers, on the bark of crossing-trunk-crossing-left.glb, on the side toward the walker, from the water up, in runs down the trunk.

- Bytes kept, shown: the step prints the sha256 of every stretch of the buffer before and after: 23 the same, one changed (the bark's COLOR_0). The file's length is the same, 1,529,196 bytes; sha256 30aee964…7bb393f (as laid 9b17aec9…b90480). The print is here: moss-step-print.txt. Run twice: the same bytes and the same print (MEASURED).
- The red of the bark: mean 0.250 to 0.310; 2,739 of 15,530 points changed, none lower. On the points that face the judged camera above the water: mean 0.200 to 0.613 (MEASURED).
- PARTS.json at 59485c36, counted by name: one sum changed, crossing-trunk-crossing-left.glb. No other row.
- The stills, drawn clean at 59485c36, against the same views drawn clean at the head (the fungi alone), MEASURED: boardwalk.test 36,123 pixels differ, 868 by more than 8 levels, all at x 13-316, y 0-568 (the trunk); over those 868 the mean colour goes from (64, 58, 46) to (51, 47, 34). boardwalk.look 13,521 differ, 247 by more than 8, at x 91-326; the mean there from (90, 82, 68) to (76, 70, 55). crossing.test: 0 pixels differ (the changed side is not seen from there).
- Read by my own eye (not a score): the trunk is darker where the moss was added, not greener and not nearer the picture. Two causes, both MEASURED in the files: the side the judged view sees is the shade side (the sun stands ahead of the camera; my ask called it the lit side, and that was loose), and the look's mossColour (0.035, 0.055, 0.015) is darker than the bark. The mask alone cannot make the bright olive moss of the approved picture; that would take the look's moss colour or the light, and neither is this unit's.
- So the head does not carry it. It is whole at 59485c36 for a reader; reverting 5cf01aa2 and then npm run parts brings it back if the lead wants it. No test was written for it.

## Tests (MEASURED, one file at a time)

tsc: 0 errors. At the fungi's tree: weather 27 (24 before, 3 added), boardwalk models 20, boardwalk 9, far-end 2, moves 6, swings 4, crossing models 9, crossing 6, landing models 7, near 5, near-held 3, near-waters 16, surfaces 71, maps 21, hostcheck 18: all passed. Not run, as the brief has it: the whole-world page tests, npm run gate, the whole npm test, the sound's tests.

## The stills

Folder boardwalk-quality/read/dune/ on this branch: six single stills, unmarked, each as x.jpg (quality 92), x.png as drawn and x.record.json, the draw's own record, unedited. Every one at the preview tier, 1280 by 720, seed 1936, at the view's own tick, by the view's own command, every record with commitDirty false and changed false. q1, q2 are boardwalk.test; z1, z2 are boardwalk.look; c1, c2 are crossing.test. Which is which goes to the deputy alone. The round before and main, for the same views, are the singles of boardwalk-quality/read/cedar/ (not copied again, to spare the disk).

## Counts (MEASURED by code; masks from the scene into empty arrays, never drawn onto a picture)

The eight views at the rough tier (the pictures are preview; the counts stay at rough as n4673 allows):

| view | against main | against the round before |
|---|---|---|
| boardwalk.test | 243,176 | 6,680 (over 8 levels: 6,679), x 111-832, y 544-719 |
| landing.test | 67,657 | 0 |
| crossing.test | 10,722 | 0 |
| causeway.test | 0 | 0 |
| gate.test | 0 | 0 |
| logrun.test | 0 | 0 |
| roots.test | 0 | 0 |
| heart.test | 0 | 0 |

With the light alone (rough), against the round before: landing.test 0; crossing.test 0.

At preview, against the round before, in parts (n4646). The thing is the grown shelves (the toned shape of bracket-fungus.glb), drawn through the view's camera without what stands before them, grown by 1 pixel; the mirror is the same about the water's level:

| view | differing | the shelves | their image in the water | neither |
|---|---|---|---|---|
| boardwalk.test | 7,051 | 7,049 (over 8 levels: 7,031), x 110-832, y 544-719 | 0 | 2 (both over 8 levels, at x 767-768, y 719, the frame's last row) |
| boardwalk.look | 1,446 | 1,446 (1,364), x 469-881, y 488-550 | 0 | 0 |
| crossing.test | 0 | 0 | 0 | 0 |
| landing.test | 0 | 0 | 0 | 0 |

So no other unit's judged view changes by this round at either tier, and nothing changes outside the shelves in this unit's two views but two pixels. Said plainly: the shelves throw no shade that the counts can find and have no image in the water in these views (the water under them lies behind the deck).

Against main at preview: boardwalk.test 257,675; boardwalk.look 259,951.

## The frame's cost, by the tier's own record (MEASURED)

| view, tier | draw calls before, after | triangles before, after | seconds before, after |
|---|---|---|---|
| boardwalk.test, preview | 3,938, 3,947 | 41,341,859, 41,381,639 | 99.1, 103.4 |
| boardwalk.look, preview | 4,290, 4,299 | 41,657,275, 41,697,055 | 121.1, 124.1 |
| boardwalk.test, rough | 1,505, 1,508 | 7,280,561, 7,293,821 | 58.5, 60.5 |
| crossing.test, preview | 3,745, 3,746 | 40,438,355, 40,442,775 | 112.4, 114.0 |
| landing.test, preview | 4,146, 4,155 | 43,496,541, 43,536,321 | 110.7, 114.9 |

Before is the round before; after is this head. The new shape is one more thing to draw: 9 calls and 39,780 triangles more at preview in the two views of this unit (one in a thousand). The seconds move by ten or twenty either way between draws on this machine.

## Hosted bytes under public/ (MEASURED by git's trees)

main 533,085,252; the round before 540,572,843; this head 540,753,727. This round adds 180,884; the branch stands at +7,668,475 against main.

## What is still apart from the approved picture, seen by eye (not a score)

The approved shelves are small, many, tucked under the boards and lit warm from behind; the build's are fewer, larger and pale, and those at the deck's right end stand out more than the picture's do. The left trunk is still dark bark with little green. The deck's boards still lie across the walk where the picture's run away from the eye.

## Files here

split9.py and count9.py (the counts in parts), moss-step-print.txt (the moss step's own print); with viewmask.py and glbinfo.py of round-6.
