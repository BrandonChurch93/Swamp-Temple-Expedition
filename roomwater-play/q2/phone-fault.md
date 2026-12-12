# The escape's water against S13 at phone size: the fault that reads first (n4388 point 2)

Written Dec 12, 12:55 AM MT, by the builder of the room waters. Nothing was built or drawn for this: the numbers are read by code off two pictures that stand already. MEASURED unless marked.

## What was measured
- Ours: the view escape.test at agent/roomwater-foam-trail 8138088b5 (the sheet and the trail together; sha256 ebea78d3f67472370994b74a88e85b8732c4b53e832845fcc302d0def5b20ef3), 1280 by 720.
- S13: references/approved/Swamp Temple Expedition - SR3 13 Escape Inside - 2720x1530.png.
- Both brought to 390 across by code (phone-fault/phone.py: luma mean and spread, the mean step of luma from one place to the next down and across, mean saturation, the share of places with luma over 140 and over 170). Boxes are shares of the picture: x0 y0 x1 y1.

| box | luma, spread | step down, across | saturation | over 140 | over 170 |
| --- | --- | --- | --- | --- | --- |
| ours, near water 0.1 0.8 0.9 0.98 | 78.4, 33.8 | 7.61, 5.16 | 0.59 | 7.0% | 0.1% |
| ours, near sheet 0.3 0.85 0.7 0.98 | 66.0, 24.2 | 7.25, 5.81 | 0.64 | 1.3% | 0.1% |
| ours, the strip at the feet 0.1 0.76 0.9 0.84 | 108.3, 45.5 | 16.75, 5.28 | 0.49 | 20.9% | 7.2% |
| S13, near water 0.35 0.84 0.85 0.98 | 118.0, 42.4 | 15.19, 8.69 | 0.33 | 30.0% | 11.8% |
| S13, water 0.3 0.75 0.9 0.98 | 114.6, 40.3 | 12.49, 8.62 | 0.32 | 26.5% | 7.4% |
| S13, mid water 0.45 0.8 0.8 0.9 | 140.3, 37.5 | 13.05, 8.28 | 0.35 | 45.0% | 24.6% |

## The fault, in one line
The near water (the lower fifth of the picture) is dark, smooth and next to bare of foam: 7.0% of it is pale against S13's 26.5 to 30.0%, its luma is 78 against 115 to 118, it is nearly twice as saturated (0.59 against 0.32), and it holds half the fine detail (step 7.6 down and 5.2 across against 15.2 and 8.7).

Not the fault by this measure: bands as such. The step down against the step across is 1.47 in ours and 1.45 to 1.75 in S13. What reads as smooth folds is that the folds are all there is: nothing breaks them.

## Why, by the sheet's own lines (src/world/pool.ts, read, not changed)
1. The eye of escape.test stands 0.078 m over the water (camera y 0.275, water 0.197). At half a metre before it the picture is about 1 m wide (RECKONED from the view's 58.84 degrees of height at 16 by 9). A patch of the sheet's foam is foamPatchM 0.6 m across: about six tenths of the picture's width each. So the near water has no small broken foam: it has a few large soft shapes, at foamCover01 0.12.
2. Foam is lit by the hall's soft light alone where no shaft falls. On main 8f8401fca the lower left was all foam (cover 0.82, foamColour 0.62, 0.5, 0.36) and read 99, 77, 48, luma 79. RECKONED from that with a plain 2.2 curve: foam of the whitest colour the reader takes would read about luma 105 there. S13's foam is over 170 on a tenth of its water. So by its colour alone the foam of the near water cannot be as pale as S13's.
3. The rest of the near water is a mirror by the angle (at this height the surface mirrors about 0.3 of what it shows at half a metre and 0.8 at 3 m, RECKONED from fresnelFloor01 0.04 and fresnelPower 7.5 on flat water) of dark walls and tan torrents, wavering by smooth swells.

## The mend I would make (nothing built before the deputy's word)
One branch from main's head once the trail has landed (the same lines of config/look.json). config/look.json only, water.risen, four numbers with their notes, each tuned on trial stills from these starting numbers (RECKONED):
- foamPatchM 0.6 to 0.15: a patch is then about 15% of the picture's width at half a metre and 4% at 2 m.
- foamSoft01 0.3 to 0.12: the patches' edges hard, so the water reads broken.
- foamCover01 0.12 to 0.3: S13's pale share. This turns back my own number of batch 155 (0.22 to 0.12), which I lowered while the patches were large.
- foamColour 0.66, 0.56, 0.42 to about 0.9, 0.84, 0.72: paler and less saturated.
One case by addition in tests/world/risen-water.test.ts, red once on main's number: a patch of the sheet's foam at half a metre before the camera of escape.test spans under a quarter of the picture's width.

What it will reach, RECKONED: the fine detail and the saturation. What it will NOT reach by itself: S13's pale share over 170 on the near water (point 2 above). That needs light on the near water or on its foam: the hall's light, or a number of the foam's own light in the sheet's lines (pool.ts and look.ts are look's). The foam at the falls' feet themselves lies on the rows 0.75 to 0.78 and is held even there by the sheet's own line for foam finer than the picture can hold (one row of the picture at 3 m is about 0.17 m of water, RECKONED): this mend does not change that either.

Nothing of the torrents' own pieces is touched.

## What it writes
Up to three trial stills and the pair's two: five stills of about 1.4 MB with records of 56 KB, five builds in place of about 5 MB each in the first clone: about 35 MB on the work disk, none on the memory disk. Free now: work 2,926 MB, memory 3,593 MB.
