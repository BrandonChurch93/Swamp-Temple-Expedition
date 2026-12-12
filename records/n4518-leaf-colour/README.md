# The heart's fallen leaves: the row's colour from S12's leaf pixels (the deputy's note n4518, point 2a)

Written by far (the agent scenes_far_builder), Dec 12, 2026. Nothing here is judged; the deputy looks and scores.

## What was asked
The lead's ruling of Dec 12, 7:21 AM MT: "The colour first, since at 0.0 percent no count can be read: a row of its own for the heart's leaves in look.json, set from S12's leaf pixels by code, the roots' row untouched; far writes it, look reads it."

## What stood (MEASURED, read in config/look.json of main d8275c992)
- The row of the heart's own stands on main since batch 170 (763aa4719, agent/hero-heart-leaf-row e24b7cc22, ask 59): `surfaces.wearByUnit.heart.leaf-litter` wears `heart-leaf-litter`, colour [0.255, 0.174, 0.102], darkColour [0.066, 0.045, 0.027]. `leaf-litter` (the hall of roots' and every other unit's) has [0.085, 0.058, 0.034] and [0.022, 0.015, 0.009].
- A slip of far's, told plainly: the mail of 7:06 AM named the leaves' colour as the row `leaf-litter` [0.085, 0.058, 0.034]. That was wrong: the heart wore `heart-leaf-litter` already. The measured shares of that mail hold (they were read off the stills).

## What changed (one commit, agent/scenes-far-heart-leafcolour 0d0722d399c783eee4a2eb87780f7fc76fb765d2, on main d8275c992)
`config/look.json`, `heart-leaf-litter`: colour to [0.42, 0.18, 0.089], darkColour to [0.109, 0.047, 0.024] (the same share, channel by channel), their two notes. 8 lines in, 8 out. No other row, no light, glow, sky or air, no model, no test, no part.

## How, by code (`leaf-colour.py`, `set-row.py`; figures in `lc0.json`, `lc1.json`, `lc2.json`)
- S12's leaf pixels: the heart's floor in S12 (as `records/n4482-leaves` has the floor), hue 10 to 33 degrees, fullness 0.5 or more, light 0.15 or more: 22,914 pixels, 3.22 of 100 of the floor; mean of 255: 111.6, 75.0, 39.8; mean in linear light 0.2148, 0.0965, 0.0302; median hue 30.0, fullness 0.64, light 0.40.
- The page's leaf pixels: the floor's pixels of heart.test (preview tier, 1280 by 720) that change by 8 of 255 or more when the row is drawn black (still `lcK`): 34,940 pixels, 22.2 of 100 of the floor at main's count of leaves. With the row black they still send back a mean of 36.2, 29.7, 16.6 (what is not the leaf's colour).
- Three stills:

| row colour | mean of 255 | median hue | fullness | light | of 100 in the band |
|---|---|---|---|---|---|
| [0.255, 0.174, 0.102] (main) | 89.2, 73.7, 42.9 | 38.7 | 0.55 | 0.30 | 0 |
| [0.515, 0.189, 0.088] (trial 1: the mean in linear light matched) | 122.7, 76.7, 39.6 | 24.3 | 0.73 | 0.45 | 85 |
| [0.42, 0.18, 0.089] (trial 2, taken: the mean of 255 matched) | 112.0, 75.0, 40.0 | 26.6 | 0.70 | 0.40 | 82 |
| S12's leaf pixels | 111.6, 75.0, 39.8 | 30.0 | 0.64 | 0.40 | 100 (by their choosing) |

- Trial 1 matched S12's mean in linear light but stood redder and fuller than S12 at the median; trial 2 matches the mean as the picture has it and lies nearer at the median. Still redder by 3.4 degrees and fuller by 0.06 at the median: S12's leaf pixels are the ones the band lets through, the page's are all its leaves. Said, not mended.
- Read against the stone beside it (the first row's way) the numbers do not close: S12's leaf over its stone is 1.04, 0.60, 0.37, the page's stone is 0.43 as light as S12's in red, and the blue would fall under 0. Not taken.

## The measure of quality.patchesPerView against S12 (preview stills, `patches-pv-lc0.json`, `patches-pv-lc2.json`)
Before 0.1115, 68.82; after 0.11122, 68.71. Patches 13, 14 and 15 alone move.

## What the count has to do next (point 2b; `orange-lc2.json`)
With this colour and main's count of leaves the page's orange share of the floor is 18.3 of 100 (S12: 3.2), 64 of 100 of it on open floor (S12: 90), two patches of 0.15 m2 or more (S12: none). The count is the next commit.

## Tests
tsc clean. The quick list whole: 331 files, 3,270 passed, 1 expected fail, 2 skipped (run `lc-quick`). `src/walk/person-coarse.test.ts` alone: 5 of 5 passed (run `lc-coarse`; its three sums stand in the file as before: inputs b8a368bc..., calls f60dd14e..., stood 13e9fa01...). Named, not run: `tests/core/page.test.mjs`. No test file touched. `npm run parts` not run: nothing under src/scenes changed.

## Pictures (unmarked pairs, preview tier)
`lc-main-take.jpg` (main d8275c992 left, the take right), `lc-take-S12.jpg` (the take left, S12 right). SEEN by far: with main's 23 heaps the take's leaves stand as broad orange sheets; S12 has a strewn few.

The still of the committed head: `out/work/wt-far2/out/work/trunk/heart.test.lcpv.png`, sha256 f7d4d674d5d9dbd26981738dfc6a6408766570e32b375df16943b088cf0ee574, END 7:57:29 AM MT; the same bytes as trial 2's still `lc2.png`, of which the pairs are made. Main's: `lc0.png`, sha256 113524eed5e9e08855343c23b334c7d114b259605253e178b31e044f1da88c10.
