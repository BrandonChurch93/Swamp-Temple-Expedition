# The alligator's trial, the mend (note n4341, Dec 12, 2026)

Nothing here bends a kit sentence or changes what a test proves: two numbers of the look file and one describe of
two cases added to the trial's own test file. Nothing is scored, marked or called anything but a trial; the helper
looks and scores. Branch `agent/look-alligator-trial`, head e8f210584d9823636b09937852c3ec2db48d780d, pushed; main
8f8401fca and 1dff1468c (batch 155) merged in by a merge each (never rebased). The trial's first paper is
n4253-alligator-trial.md.

## What was asked and what was done

| Asked (n4341, point 3) | Done | Where |
|---|---|---|
| the eye's shine lowered to dull by the kit's words | `surfaces.byName.alligator-eye.lanternBack` 4 to 1 (commit 4128541da), then 1 to 0.3 (commit 6f549a457) | config/look.json, a LOG line each in lanternBackNote |
| the wake's shine left out or made to follow the wake's curve | left out: `water.wakeLampShine01` 0.12 to 0 | config/look.json, a LOG line in wakeLampShine01Note |
| the wet line kept | no number of it changed: wetLine01 0.35, wetLineM 0.006, wetLineColour [0.4, 0.37, 0.29], wetBandM 0.06 | |

The kit's line: kit/04-LOOK.md, point 10 (line 36): "with dull eyeshine only where the lantern catches it (`T-F`)".

The figure the eye is held to: the eye's orb in the film still at tick 404 no brighter than the brightest point of
the eye's orb in T-F. MEASURED by code on T-F (the orb, x 490 to 522, y 911 to 934 of 2720 by 1530): the brightest
point 166, 142, 116 of 255 as stored, a brightness of 145 by the weights 0.2126, 0.7152, 0.0722; the orb's mean
59, 53, 48. T-F is a picture by day; the figure is a bound from above, not a likeness.

Why the wake's shine is left out and not bent: the shine read the lean of a wake's crests toward the flame, and the
crests of a wake are drawn as straight lines along each arm (src/world/outside.ts, the wakes' loop), so the shine lay
as straight bars. A shine that follows a curved V needs the wake's own shape curved first; that is code of the
swamp's water, not in this order. At a share of 0 both waters are drawn by the lines of before the keys stood, to the
letter (the trial's test holds it, and the new case holds it for the look file as it stands); the piece stays in the
code, unlit.

## The eye, MEASURED by code on the film stills at tick 404 (the head's own model)

The orb picked by colour (red over blue by more than 70, red over 110) in the box x 980 to 1035, y 1040 to 1098:
996 points in the last still.

| Still | lanternBack | The orb's middle, mean as stored | Brightness of that mean | The orb's brightest point |
|---|---|---|---|---|
| round 2 (both2-404) | 4 | 248, 234, 143 | 231 | 251, 240, 159 (236) |
| the mend's first number (mend-404) | 1 | 222, 179, 65 | 180 | 230, 195, 84 (194) |
| the mend's second number (mend2-404) | 0.3 | 163, 107, 33 | 113 | see below |

Told plainly: the first number, 1, was a reckoning that failed: the orb still stood at 180, over the figure. The
round of stills was stopped by me while its second still drew (no picture written), the number lowered to 0.3 and
the stills drawn anew.

At 0.3: the orb's mean 161, 107, 38, a brightness of 113; 99 in 100 of the middle's points at or under 138; 17 of
the orb's 996 points stand over 145 (the brightest 194, 166, 122, a brightness of 169). Those 17 lie at the orb's rim
and are whiter than the orb: there the lid's own wet shine, which no key of the trial moves, is mixed into the
point. What I saw (no score): a flat dull orange oval; at 4 it was near white.

## The water, MEASURED

The still of main's head 8f8401fca at tick 479 (head-479) against the mend's still at tick 479 (mend2-479), both on
the head's own model, by out/work/gator/differ.py: 37,775 of 4,161,600 points differ, 7,932 by more than 8 of 255,
all of those in the box x 1373 to 1787, y 430 to 715: the animal's head and back where they cross the water (the wet
line and the hide's own band). Mean colour there: before 61, 55, 40; after 90, 83, 61. In a box of open water left of
the animal (x 250 to 1100, y 450 to 900) no point differs at all.

So the faint straight rays that fan over the water from the lower left at tick 479 are not the trial's: they stand
in main's own still, point for point. What draws them I have not traced (UNKNOWN; the carried light's own pieces are
the first place to read).

Main 1dff1468c, merged in after the stills, changes the flood sheet's numbers of the escape alone (config/look.json);
no number of the swamp's water, of the alligator's rows or of the shaders. The stills stand for the head. STATED,
not drawn anew.

## The three pictures (640 by 360 a side, the gap 12, nothing drawn on either; out/work/gator/small-pair.py)

In the folder gator-trial/ of this branch:

| Picture | Left | Right | Size by code | sha256 |
|---|---|---|---|---|
| gator-479.before-beside-after.mend.jpg | main 8f8401fca, tick 479 | the mend, tick 479 | 1292 by 360, 101,722 bytes | 7ff59dde2989488794f3f0c94c319083ca9d72c31ea5363d08fd28ca8a7db641 |
| gator-479.after-beside-TF.mend.jpg | the mend, tick 479 | T-F | 1292 by 360, 97,037 bytes | 56f6560e93c82c77db6bef8d5a2acda7f884166d3ea187b30b0112928285d463 |
| gator-404.after-beside-S02.mend.jpg | the mend, tick 404 | S02 | 1292 by 360, 135,885 bytes | df6fd52068593612c7d048c70b66f4e6536ec8a94d3ce11902565f6ea125a9e5 |

The film stills behind them (2720 by 1530, on the work disk, not in git): mend2-404
15377bb14aba42f5e6e1330f99e9885c6fd8f07a566377924fb629ce6b86ec2b, mend2-479
b651d742f5d3d2154517e1f22ef28cd7ee9563955f14bd3addde1b87d227ac85, head-479
f0ac3ee135efeb4c664107a4dc9f33ed05cdcc2135a13663c71a0abfb23ba86c.

## Files

- `config/look.json`: two values changed (both the trial's own keys), their two notes each with a LOG line.
- `tests/world/alligator-trial.test.ts`: one describe of two cases added at the end; it reads the look file as it
  stands: the wake's shine is out (both waters' lines are the bare ones), the eye's number is over 0 and at most 1,
  the wet line stands. No case that stood is changed.

## What was run (MEASURED; raws in gator-trial/mend/ of this branch)

At the head e8f210584, 0 lines of git status:

| Run | RC | Count | Seconds | Raw |
|---|---|---|---|---|
| npx tsc --noEmit -p . | 0 | | 6 | tsc-mend-3.log |
| node tools/parts.mjs --check | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended | | parts-mend-3.log |
| the 42 files of tests/world, one by one | 0 each | 417 passed, 0 failed, 0 skipped | 162 | cases-mend-head-e8f210584/ |

Slowest files: lamp-follow 19 s, roofed-waters 17, risen-water 11.

Stills (film tier): mend-404 558 s, mend2-404 568 s, mend2-479 512 s, head-479 504 s; builds 53, 98 and 91 s.
Least free space on the work disk in these steps: 1,419 MB; the memory disk 2,965 MB throughout (round3-summary.txt,
round4-summary.txt, written before each heavy step).
