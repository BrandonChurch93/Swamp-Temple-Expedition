# The near water's foam (n4389, n4398): detail

Written Dec 12, 1:54 AM MT, by the builder of the room waters. MEASURED unless marked.

## Head
agent/roomwater-near-foam 72fc91fd31ff2395fe47b5f14ac125876269d6db, from main 7913246f1db215b079e4a1b4225a0048c141bd84 (no merge).
- f64fe2733: one case by addition, tests/world/risen-water.test.ts, 32 lines added at the file's end, no standing line changed.
- 72fc91fd3: config/look.json, water.risen, four numbers and their four notes (8 lines; each note keeps its sentences and gains the reason).

| number | main | head |
| --- | --- | --- |
| foamPatchM | 0.6 | 0.15 |
| foamSoft01 | 0.3 | 0.12 |
| foamCover01 | 0.12 | 0.4 |
| foamColour | 0.66, 0.56, 0.42 | 0.8, 0.72, 0.58 |

## Two things that are not as I named them at 12:56 AM
1. foamCover01 is 0.4, not 0.3. The sheet's foam is a field of patches cut at 1 less the cover; the field keeps near its middle, so the share of the water that is foam is not the number itself. By the field's own sum (the shader's three lines, made in numpy over 1,600 by 1,600 places): at 0.3 with foamSoft01 0.12 foam lies on 0.128 of the open water; at 0.4 on 0.286. S13's water is pale on 0.265 to 0.300 of it. The landed bound (the near sheet's mean cover under 0.5) holds.
2. The share of pale places (luma over 140) went DOWN, 6.7% to 4.1%, as the other three measures went toward S13. As reckoned at 12:56 AM, foam on the near water is lit by the hall's soft light alone and is no paler than about luma 100 there; where it lies it takes the place of the mirror's bright folds. S13's 26.5 to 30.0% is not reached by foam's colour, and was not to be sought past cream (n4389 point 2).

## The four measures, at 390 across (phone-fault/phone.py), the near water, box 0.1 0.8 0.9 0.98
| | pale over 140 | luma | saturation | step down, across |
| --- | --- | --- | --- | --- |
| main 7913246f1 | 6.7% | 76.5 | 0.60 | 6.63, 4.36 |
| head 72fc91fd3 | 4.1% | 83.3 | 0.53 | 9.12, 5.14 |
| S13 (0.35 0.84 0.85 0.98; 0.3 0.75 0.9 0.98) | 30.0%; 26.5% | 118.0; 114.6 | 0.33; 0.32 | 15.19, 8.69; 12.49, 8.62 |

Other boxes, main then head: the near sheet 0.3 0.85 0.7 0.98: luma 61.5 to 73.0, saturation 0.66 to 0.56, step 4.90, 3.91 to 7.15, 5.53, pale 0.7% to 0.5%. The strip at the feet 0.1 0.76 0.9 0.84: luma 107.3 to 110.1, spread 45.8 to 38.3, pale over 140 20.4% to 14.1%, over 170 7.2% to 5.9%: there the foam is finer than the picture holds and lies as an even share (the sheet's own line), so the strip is a little flatter.

Main's still is not the one of the trail's pair (sha256 a877f31e... against ebea78d3...): other heads of batch 158 changed the picture (the spray at the falls' feet is tan now). The measures above are main as it stands.

## The case
New describe at the file's end, "the sheet's own foam before the camera of the view escape.test", one case: "is broken water there: the camera looks up the run, and at half a metre before it one turn of the foam across the run is under a quarter of the picture's width". It holds the sheet's two lines of the foam's field word for word, that the water of the view's state is risen water, that the camera looks up the run (so across the run is across the picture), and the sum: the picture's width at the water half a metre before the camera (by the view's angle and the film's shape: 1.015 m) against foamPatchM.
- Red once on main's number (raw: near-foam/near-red-main.txt): "AssertionError: expected 0.5913701003087257 to be less than 0.25" at tests/world/risen-water.test.ts:422:33; 1 failed, 11 passed of 12.
- On the head: 12 of 12 (raw: near-foam/near-green.txt). The 11 standing cases are untouched and green.
- No standing case holds any of the four numbers to a named value (searched every test file).

## Trial stills (scratch branches of my clone, not pushed, not for main), escape.test, the near water
| trial | numbers | pale over 140 | luma | saturation | step down, across |
| --- | --- | --- | --- | --- | --- |
| a | patch 0.15, soft 0.12, cover 0.3, colour 0.9, 0.84, 0.72 | 5.5% | 80.5 | 0.56 | 9.07, 5.55 |
| b | the same, colour 0.8, 0.72, 0.58 | 5.3% | 79.0 | 0.57 | 8.57, 5.33 |
| c | as b, cover 0.4 | 4.1% | 83.3 | 0.53 | 9.12, 5.14 |

The colour: two tried, the bound (a) and one under it (b); b keeps four fifths of a's gain in fine detail, so the lower was kept. Nothing lower was tried. The take is c with its notes: its still has the same bytes as c's (sha256 d03abe761e0b9c3cf04ee264cce93de58be1dfe16cec71b962ac30cdd989d0be).

## Tests
- The list (src/scenes/escape tests/scenes tests/world src/world src/core/draw.test.ts src/core/particles.test.ts) at 72fc91fd3: 76 of 76 files, 685 of 685, 1:47 to 1:53 AM MT. npx tsc --noEmit -p .: exit 0.
- No merge of main was made, so npm run parts was not run.

## Pictures (near-foam/, plain, nothing drawn, sizes by code)
- escape.test-main-7913246f1-beside-take-72fc91fd3.png, 1280 by 360.
- escape.test-take-72fc91fd3-beside-S13.png, 1280 by 360.

## Not reached
- S13's pale foam on the near water (over 140 on 26.5 to 30.0%, over 170 on a tenth): the foam there is pale tan at luma about 100. It needs light on the near water; that is not asked (n4389 point 3).
- The fine detail is at 9.1 and 5.1 against S13's 15.2 and 8.7.
- The churn at the falls' feet themselves: on the rows 0.75 to 0.78 the foam is an even share, not patches.
- Frame 17,700 not drawn. No clip: the foam's run is unseen in motion.
- Nothing of the torrents' pieces was touched; nothing in pool.ts.

## Disk
Counted before each draw: a still 1.4 MB with a record of 56 KB, a build in place about 5 MB. Five stills drawn (main, a, b, c, the take). Work disk 2,898 MB before the first, 2,874 MB now; memory disk 3,593 MB throughout.
