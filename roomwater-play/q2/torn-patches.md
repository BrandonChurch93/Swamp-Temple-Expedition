# The torn patches (n4448 point 3) and the flat grey band (n4459 point 3)

Room waters, Dec 12, 4:10 AM MT. No kit sentence bent, no test touched, no case changed.

## The take

- Branch: agent/roomwater-torn-patches, head ba13e7b2c428d88291d9e4e984ed1595961f1a3f, one commit from main
  0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd. config/look.json alone, two numbers of water.risen and their notes:
  - foamPatchM 0.15 -> 0.07: the patches next to the eye break up small.
  - foamSoft01 0.12 -> 0.05: they keep a sharp rim (with the smaller patch alone the rim softens in the picture).
- Test files touched: none. The list (src/scenes/escape tests/scenes tests/world src/world src/core/draw.test.ts
  src/core/particles.test.ts): 79 of 79 files, 706 of 706 cases; tsc 0 (4:06 to 4:10 AM; torn-patches/list-ba13e7b2c.txt).
- Still: escape.test, 1280 by 720, drawn at ba13e7b2c (the same bytes as the trial r2 before the notes were written).
- Pairs, unmarked, 640 each half: torn-patches/escape.test-main-0b1baf1ec-beside-take-ba13e7b2c.png and
  torn-patches/escape.test-take-ba13e7b2c-beside-S13.png.

## MEASURED, main 0b1baf1ec against the take, by code (first clone out/work: flat.py, phone.py, lines.py)

"Flat" = the spread of luma over 7 by 7 places is under 2.5 (nothing mirrored, no ripple). Near water = box 0.1 0.8 0.9 0.98.

| | main | take | S13 (0.35 0.84 0.85 0.98) |
|---|---|---|---|
| near water, flat places | 19.1% | 11.4% | 0.0% |
| in flat patches over 2,000 places | 6.5% | 0.0% | 0.0% |
| in flat patches over 500 places | 13.2% | 4.9% | 0.0% |
| largest flat patch, places | 3,426 | 1,762 | 4 |
| steepest tenth of the luma's slope (the sharp edges) | 16.5 | 16.2 | 25.4 |
| mean luma, near water | 83.3 | 82.6 (0.8% less) | 118.5 |
| mean luma, the whole picture under row 0.76 | 85.4 | 84.8 (0.7% less) | |
| step of luma down / across, at phone size | 9.12 / 5.14 | 9.41 / 5.82 | 15.2 / 8.7 |
| lined / turn (the rings) | 0.70 / 0.30 | 0.62 / 0.34 | 0.65 / 0.10 |
| pale over 140 | 4.1% | 2.3% | 26.5 to 30.0% |
| colour, sat | 104, 80, 51; 0.53 | 104, 80, 50; 0.53 | |
| places over row 0.74 that change by over 2 luma | | 0.00% | |

## What it costs, named

- Foam finer than the picture can hold goes over into its even share (pool.ts, read only: rippleFade 0.5 to 1.9 turns
  in a pixel). With the eye 7.8 cm over the water a smaller patch brings that nearer. RECKONED from the shader's own
  sums (foamsim.py, not a measure): the even share is over half on 1% of the near water on main, on 18% in the take.
  There the foam is an even veil of 4 tenths over the mirror; the rings show through it. MEASURED what it does: lined
  0.70 to 0.62, pale over 140 from 4.1% to 2.3%.
- It is two numbers. With foamPatchM alone (trial r1) the steepest slope falls to 14.8.
- It turns nothing back: both numbers go further the way batch 165 took them (0.6 to 0.15, 0.3 to 0.12).

## Trials (scratch, local, from main 0b1baf1ec; near water)

| trial | numbers | luma | flat | over 2,000 | largest | slope | lined / turn |
|---|---|---|---|---|---|---|---|
| main | 0.15, 0.12 | 83.3 | 19.1% | 6.5% | 3,426 | 16.5 | 0.70 / 0.30 |
| r1 9bff68e0d | foamPatchM 0.07 | 82.9 | 10.6% | 0.0% | 1,492 | 14.8 | 0.62 / 0.33 |
| r2 7c65b715a | foamPatchM 0.07, foamSoft01 0.05 (the take) | 82.6 | 11.4% | 0.0% | 1,762 | 16.2 | 0.62 / 0.34 |
| r3 c66592de6 | foamPatchM 0.1, foamSoft01 0.06 | 82.4 | 17.4% | 7.3% | 3,818 | 16.6 | 0.66 / 0.33 |
| r4 310b554ed | foamPatchM 0.05, foamSoft01 0.05 | 83.5 | 8.9% | 0.0% | 1,863 | 14.4 | 0.62 / 0.44 |

## The flat grey band: not the same take

No number of the take reaches it. MEASURED: the band (x 0.05 to 0.45, rows 546 to 560) is 54.0% flat on main and 54.0%
in the take and in every trial above: round a fall's foot the cover is foamCover01 0.4 + foamFoot01 0.6 = 1, whole
foam whatever the patch's size. It needs a third number. Two trial stills atop the take, nothing built on a branch of
mine for it (n4418 point 4: "foamFoot01 stays"):

| trial atop the take | band flat | luma there | near water | white strip at the right foot (places over 245) |
|---|---|---|---|---|
| the take | 54.0% | 97.0 | as above | 1,156 |
| r6 9569b8287: foamFoot01 0.6 -> 0.2 | 6.7% | 97.9 | the same as the take, place for place | 489 |
| r5 6261c1502: foamStretch 2.5 -> 1 | 3.5% | 98.0 | flat 5.9%, largest 1,708, slope 16.4, lined 0.65, turn 0.21, luma 83.4 | 92 |

- r6 changes the band alone: the rings run up to the falls' feet. It bends n4418 point 4.
- r5 also makes each patch as long as it is wide (round flecks) and ends the feet's foam at the rim: it turns back the
  trail of batch 158.
- Pairs, unmarked: torn-patches/band-trial-take-ba13e7b2c-beside-foamFoot01-0.2-9569b8287.png and
  torn-patches/band-trial-take-ba13e7b2c-beside-foamStretch-1-6261c1502.png.

Free MB: work 2,757, memory 3,593.

## After the merge of main fb5b11846 (n4463 point 3), 4:52 AM MT

- Head now: agent/roomwater-torn-patches 58c7a9b1a544952d1b12167f8cf75ec383ced6ef = the merge of main
  fb5b1184659c51fa93558040646e75b254ef434a (batches 168 to 175) into ba13e7b2c; merged, not rebased; no joining line
  was mine to settle (no conflict); the head differs from main in config/look.json alone, the two numbers and their notes.
- npm run parts: rc 0, "2 stand-in, 344 built, 0 fallback, 2 ended ... Written: parts/PARTS.json (unchanged)".
  npm run parts -- --check: rc 0, "The register on disk reads as the lists give it."
- The list at 58c7a9b1a: 80 of 80 files, 710 of 710 cases; tsc 0 (4:42 to 4:46 AM; torn-patches/list-58c7a9b1a.txt).
  src/walk/person-coarse.test.ts not run: the head touches config/look.json alone (water.risen's foam).
- Stills drawn anew at fb5b11846 and at 58c7a9b1a: every measure of the table above is the same to the last figure
  (main's still differs from the one at 0b1baf1ec in 0.00% of its places by over 2 luma; the take's likewise).
- Pairs at these heads, unmarked, 640 each half: torn-patches/escape.test-main-fb5b11846-beside-take-58c7a9b1a.png and
  torn-patches/escape.test-take-58c7a9b1a-beside-S13.png. The two pairs at ba13e7b2c stay; the band's two trial pairs
  were drawn atop ba13e7b2c, before the merge.

Free MB: work 2,731, memory 3,593.
