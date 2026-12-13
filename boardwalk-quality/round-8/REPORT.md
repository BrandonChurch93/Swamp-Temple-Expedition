# Boardwalk: the vines wound in pairs (a try)

No kit sentence is bent and no test on main or of the rounds before is changed (MEASURED: tests changed by additions only, three added at the end of src/scenes/boardwalk/weather.test.ts). Two things to name for the lead's ruling: (1) one hanging vine, the one at the left of the judged view, no longer follows its laid line all the way: its hung end stays where the bake put it and its lower end comes down to the water half a metre aside; (2) the vines on the two trunks right of the break are redrawn (n4637: their shape is this unit's), so crossing.test and landing.test change where those vines and the hanging vines stand; counts and unmarked pairs below.

Written 7:40 PM MT, Dec 12. Head of agent/boardwalk-quality: aba89d6480aa88bb42b761d1944eafa6aae5ba11 (MEASURED by git ls-remote). Base: main 8f77a8ff6e78805de4325f560918f555af3e98d4 (the newer main bd5306b05 is not merged, by n4752).

## The fault taken

The reader's words on the vines (STATED, n4726 a): the vines "lost" their "twist"; the band at the right trunk "reads as a hose or pipe"; the right hanging vine is "a flat pale featureless ribbon"; the left one ends on the tip of the broken board. The aim given: "round 4's weight and dark woody tone with main's twist and crisp edge".

## What changed, in ten lines

1. pipeline/blender/boardwalk/weather_vines.py, take 3 (no bpy; this unit's own script): with the numbers' new row twine, of each three laid tubes the stem and a second strand 0.7 to 0.95 as thick wind round each other, a turn every 0.55 to 0.95 m, lying against each other and parting here and there; there is no climber; the creeper hangs by them as before.
2. Each stem on the two trunks right of the break (crossing-trunk-crossing-right-1.glb and -2.glb) is such a pair too, at 0.68 of the laid girth, its tone [1.4, 2.1] (before [2.3, 3.0]). Every other shape of those two files keeps its bytes (the step writes the vines' shape only).
3. The right hanging vine (the seventh of the laid order) loses the thin girth it had of its own and is a pair at the girth of the others.
4. The left hanging vine (the fourth of the laid order) hangs half a metre aside at its lower end (new row hang; nought for every other vine, held by a test). MEASURED through both cameras with the two boards on end as a mask in an empty array, grown by 14 pixels for the vine's own width: as laid, 36 of the 130 points of its line over the water lie behind a board in boardwalk.test; at half a metre to -x none does in either view; to +x none in boardwalk.test but 49 of 166 in boardwalk.look.
5. Surface, sheets and the look: as in the round before. No sheet made, no row of config/look.json touched.
6. Files written: lianas.glb 25 vines, 137,784 triangles (125,320), 6,406,112 bytes (5,880,344), sha256 c46ce5078469e9f3efa317677f806cd408797c4fbceef26217ea8d589d9b1b04; crossing-trunk-crossing-right-1.glb 31,816 triangles (27,592), 1,991,304 bytes (1,795,892), sha256 aeaaa06d9ebfdd23696297ba434568cef34dd15d5d5ad28b49932659538a94ec; crossing-trunk-crossing-right-2.glb 35,376 triangles (29,232), 2,097,076 bytes (1,812,748), sha256 3e531dec861a340d556387cd0cbba85935a85edb7f043c6061e142cd587215c1. Two runs: the same bytes (MEASURED).
7. The rows of public/models/boardwalk/models.json and crossing.models.json for those files, by the step's own --table.
8. Three tests added (describe "the vines wound in pairs"): they read every skin of the files, find the pairs and count the turns one strand makes round the other. MEASURED: 19 pairs among the hanging vines, 5.4 to 13.4 turns each; 4 and 6 pairs on the two trunks. With the files of the round before put back, the two that read the files fail (no pair); the files were then restored.
9. Lines appended at the end of pipeline/blender/boardwalk/RECIPE.md and one row added to ASSETS.md.
10. parts/PARTS.json by npm run parts, as commits of its own.

Not touched (MEASURED by git diff against the round before): world/layout.json, config/, src/world/, src/core/, src/walk/, src/creatures/, tools/, kit/, references/, every other unit's folder.

## Said plainly: what was tried and dropped, and one head replaced

- The vines in the look's surface for thick hanging vines (a lit rim): drawn once, no gain seen at the vines' edge, and two tests of this unit would have had to change. Dropped; nothing of it is on the branch.
- A paler tone on the side toward the sun: drawn once, no gain seen on the left vine, and the near vine at the right went grey. Dropped; nothing of it is on the branch.
- The head pushed first, 7a78dc6e, hung the left vine to +x. Its boardwalk.look still showed the vine coming down behind the same broken board. It was replaced by aba89d64 (to -x). No still of 7a78dc6e is handed in.

## Tests (MEASURED, one file at a time)

tsc: 0 errors. At 7a78dc6e: weather 24 (21 before, 3 added), boardwalk models 20, boardwalk 9, far-end 2, moves 6, swings 4, crossing models 9, crossing 6, landing models 7, near 5, near-held 3, surfaces 71, maps 21, hostcheck 18: all passed. At aba89d64 (one number and one file changed since): tsc 0 errors; weather 24, boardwalk models 20, boardwalk 9, near 5, maps 21, hostcheck 18: all passed; the others were not run again. Not run, by the brief: the page tests, npm run gate, the whole npm test, the sound's tests.

## The stills

Folder boardwalk-quality/read/cedar/ on this branch: ten single stills, unmarked, each as x.jpg (quality 92), x.png as drawn and x.record.json, the draw's own record, unedited. Every one at the preview tier, 1280 by 720, seed 1936, at the view's own tick, by the view's own command. n1, n2, n3 are boardwalk.test; w1, w2, w3 are boardwalk.look; g1, g2 are crossing.test; y1, y2 are landing.test. Which is which is with the deputy alone (each record names its commit). The two stills of crossing.test and landing.test that show the round before were drawn at this head with the round before's five files put back in the working tree (their records say commitDirty true); the files were restored after (git status clean, MEASURED).

## Counts (MEASURED by code; masks from the scene into empty arrays, never drawn onto a picture)

The eight views at the rough tier (the pictures are preview; the counts stay at rough as n4673 allows):

| view | against main | against the round before |
|---|---|---|
| boardwalk.test | 238,286 | 90,201 (over 8 levels: 34,213) |
| landing.test | 67,657 | 43,840 (over 8 levels: 9,140) |
| crossing.test | 10,722 | 14,350 (over 8 levels: 340) |
| causeway.test | 0 | 0 |
| gate.test | 0 | 0 |
| logrun.test | 0 | 0 |
| roots.test | 0 | 0 |
| heart.test | 0 | 0 |

With the light alone (rough), against the round before: landing.test 33,448 (over 8 levels: 9,556); crossing.test 16,948 (over 8 levels: 92).

At preview, against the round before, in parts (n4646). The thing is the vines as they were and as they are (the hanging vines' file whole and the toned shape of each of the two trunks), drawn through the view's camera without what stands before them, grown by 1 pixel; the mirror is the same about the water's level:

| view | differing | the vines | their image in the water | neither |
|---|---|---|---|---|
| boardwalk.test | 103,797 | 59,878 (over 8 levels: 31,583) | 16,992 (248) | 26,927 (over 8 levels: 1,732; 23,020 of them at 1 or 2 levels) |
| boardwalk.look | 128,716 | 59,234 (32,250) | 19,433 (3,197) | 50,049 (over 8 levels: 1,330; 46,708 at 1 or 2 levels) |
| crossing.test | 21,960 | 729 (325), x 1178-1279, y 0-89 | 0 | 21,231 (over 8 levels: 3; the most 9 levels) |
| landing.test | 74,666 | 17,058 (4,206), x 0-1118, y 0-359 | 9,627 (1,379) | 47,981 (over 8 levels: 1,545; 41,194 at 1 or 2 levels) |

The part that is neither, plainly. Over 8 levels it lies in a few places (cells of 160 by 120): in boardwalk.test 1,079 at x 0-159, y 480-599 and 246 at x 160-319, y 360-479, 217 at x 640-959, y 360-479; in boardwalk.look 1,103 at x 0-479, y 480-719; in landing.test 1,003 at x 960-1279, y 480-599 and 222 at x 1120-1279, y 240-479. SEEN by eye in the pairs: these are the vines' shade on the boards, the water and the bark beside them; a mask of the shade was not made, so by code this is UNKNOWN. The rest of it, one or two levels over much of each frame, is UNKNOWN: the vines hang in the lit haze, and the haze before and behind them changes with them; no thing other than the vines was changed (MEASURED by git diff). In crossing.test no pixel outside the vines moves by more than 9 levels.

Against main at preview: boardwalk.test 252,697; boardwalk.look 259,208.

## The frame's cost, by the tier's own record (MEASURED)

| view, tier | draw calls before, after | triangles before, after | seconds before, after |
|---|---|---|---|
| boardwalk.test, preview | 3,938, 3,938 | 41,136,371, 41,341,859 | 110.9, 99.1 |
| boardwalk.look, preview | 4,290, 4,290 | 41,451,787, 41,657,275 | 120.4, 121.1 |
| boardwalk.test, rough | 1,505, 1,505 | 7,212,065, 7,280,561 | 58.0, 58.5 |
| crossing.test, preview | 3,745, 3,745 | 40,232,867, 40,438,355 | 132.7, 112.4 |
| landing.test, preview | 4,146, 4,146 | 43,291,053, 43,496,541 | 128.1, 110.7 |

Before is the round before; after is this head. The calls are the same; the triangles rise by 205,488 at preview (half of one in a hundred). The seconds move by ten or twenty either way between draws on this machine.

## Hosted bytes under public/ (MEASURED by git's trees)

main 533,085,252; the round before 539,567,335; this head 540,572,843. This round adds 1,005,508; the branch stands at +7,487,591 against main.

## What is still apart from the approved picture, seen by eye (not a score)

The approved vines are lit, warm brown, with knots, and stand against bright haze; the build's are darker and the left one now stands before the dark trunk for most of its run in the judged view, so it reads less than it would against the lit water (to the other side it hides behind the board in the second view). The turns of a pair are fairly even along its length. Here and there a pale fleck of the bark sheet's lichen sits on a vine and reads as a white speck. Below the water the vines show through it for a way. The left trunk in the approved picture is green with moss up its lit side; the build's is dark bare bark.

## Files here

split8.py (the counts in parts), rest8.py (where the part that is neither lies), clear8.py (the left vine and the broken board through both cameras); with viewmask.py and glbinfo.py of round-6 and comps.py of round-7.
