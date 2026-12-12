# The crossing's moss as wisps: a trial draw, take 178 (near, Dec 12, 4:21 AM MT by the clock)

Not ordered: made while mails were held (n4452), after n4431 point 1 ("Against S03 the tresses are still denser and straighter than its wisps"). It is a trial for the deputy's look, no hand-in. The feet's head f0261cefb is untouched. No kit sentence bent, no test changed, no config number, no row's state changed.

## Where
- Trial branch: agent/scenes-near-wisp-trial 5cc91c49ffcf0daf67da65c40e32929025818627 = f0261cefb (take 176) + 2534a2f4b (five trunk files) + the merge of main 0b1baf1ec (no rebase; the register by npm run parts alone).
- The step: agent/scenes-near-bake 3772d565b90358912bceb2c1fbab85c37b7d4f82, pipeline/blender/boardwalk/wisp_moss.py (90 lines, no Blender) and its numbers in shapes.json, "wispMoss": placeM 0.5, lean 0.04 to 0.14, bulge 0.03 to 0.08, ownTurn 0.6, footWidth 0.35.
- Five files changed, each of the same byte count and triangle count as in take 176: crossing-trunk-behind-the-platform-left, crossing-left-far, crossing-left, crossing-right-1, crossing-right-2 (.glb). crossing-right-far holds no moss in the frame and kept its bytes.

## What the step does
Each place of half a metre where moss hangs in crossing.test's frame draws one direction, one lean and one bulge, so a bunch sways together; each tress turns a little of its own and narrows toward its foot to 0.35 of its width. Only x and z of the moss's points move. No height changes, so every foot ends where take 176 ended it. No point is added or taken.

## MEASURED (by code, through S03's camera; raw-wisp178.log, raw-wisp-measure.log)
| | take 176 | take 178 |
|---|---|---|
| tresses in the frame | 1,925 | 1,929 |
| width, middle of them | 0.15 m | 0.11 m |
| leaves the straight line by (share of length), middle | 0.03 | 0.06 |
| the same, ninth of ten | 0.07 | 0.08 |
| moss within 0.6 m of the way | 0 | 0 (nearest in plan 1.23 m, both) |

- Tresses swayed: 1,520 + 12 + 178 + 406 + 90 = 2,206 in the five files (the step counts every tress of a place that has one in the frame); 3 left as they lay because they would have stood before a stone head. Farthest step aside of a tress: middle 0.09 to 0.14 m, greatest 0.42 m.
- A second run of the step wrote the same bytes for all six files.
- The width in pixels of a tress's box grew (52 to 60 at 8 to 14 m): a leaning tress fills a wider box. It is not a thicker tress.
- The count is not thinned: as dense as take 176 by number.

## RAN
- Still: crossing.test, film tier, 2720 by 1530, RC 0, 1,078 s, on f0261cefb + the five files (before main was merged in; the picture was not drawn again after the merge). Lowest free during it 1,208 MB.
- On 5cc91c49f: tsc RC 0; node tools/parts.mjs --check RC 0; the quick list whole 325 files, 3,230 passed, 1 expected fail, 2 skipped, RC 0, 321 s; lowest free 1,206 MB (reckoned about 1,135). The crossing's two case files alone before the merge: 14 passed. tests/core/page.test.mjs: not run by itself. tests/tools: not run (no row's state changed).
- A first run of the step stopped at once with a KeyError (I had put its numbers inside another step's row); nothing was written; mended and run again. hang_moss.py still writes take 177's bytes with the mended shapes.json (checked on landing-trunk-left).

## SEEN by me (the deputy scores)
- wisp-178-take-176-and-178-left-cut-phone-844.png and -right-cut-: take 176 at the left, take 178 at the right, unmarked.
- The straight curtain is gone: the bunches fan out and end in points; strands show singly against the fog.
- Against it: the lean is the same kind everywhere, so several bunches read as sprays blown aside, some nearly diagonal at the right edge, where S03's wisps hang straight down and are only ragged. A smaller lean (about 0.02 to 0.06) with the narrowing kept would likely sit closer to S03; that is RECKONED, not drawn.
- wisp-178-after-crossing.test-beside-S03-phone-844.png: beside the picture the moss is still darker and more of it than S03's grey threads.

## If wanted next
One more draw with the lean halved and one tress in three taken out of the frame's bunches (a thinning step is not written yet). About 20 minutes a draw.

## Take 179, added 4:43 AM MT by the clock: the lean more than halved
- Trial branch head now: agent/scenes-near-wisp-trial ba33e790c08179c33f0d52c7a132550660a13e03 (take 179 on top of take 178's 5cc91c49f; the register by npm run parts alone; parts --check RC 0). The step: agent/scenes-near-bake d1565f3ba69ed9e391344153e8a9a3dfe5588979; wisp_moss.py now reads a named row; "wispMoss179": lean 0.02 to 0.06, bulge 0.02 to 0.05, the rest as take 178. Without the row's name the step still writes take 178's bytes (checked on one file).
- MEASURED (raw-wisp179.log): 1,924 tresses in the frame; width, middle 0.11 m; leaves the straight line by 0.04 of its length at the middle, 0.06 at the ninth of ten; farthest step aside, middle 0.07 to 0.09 m, greatest 0.21 m; moss within 0.6 m of the way 0. A second run wrote the same bytes (one file tried). Bytes' and triangles' counts as take 176.
- Still: crossing.test at film, RC 0, 1,079 s, drawn on 5cc91c49f (main 0b1baf1ec merged) + the five files; lowest free 1,199 MB (reckoned about 1,170).
- NOT RUN on ba33e790c: tsc, the quick list, the crossing's cases. Main fb5b11846 is not merged into the trial branch.
- SEEN by me: wisp-179-take-176-and-179-left-cut- and -right-cut-phone-844.png (176 at the left), wisp-179-take-178-and-179- (178 at the left). The tresses hang nearly straight down again but end in points and stand a little apart; the sprays of take 178 are gone. Of the three I would put take 179 beside S03. The moss is still darker and more than S03's.
- No picture of take 179 beside S03 was made (the compare tool was not run while the gates ran).
