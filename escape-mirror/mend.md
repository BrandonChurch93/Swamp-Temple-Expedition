# The mirror of risen water takes the room's mist: the mend, a stand-in, nothing judged

Written by the look's builder, Dec 12, 2026, 6:00 AM MT, to the helper's note n4464, point 1. Branch
agent/look-escape-mirror, head 66278f11bbaba793ad8546756e16e5fa74a6b3e1: one commit on main 71d40e9cc. The words
before it: words.md in this folder. No unit is scored here and nothing is called done.

## What changed

- src/world/index.ts: the sample of the inside tells risen water once (`risenOf`) and, for it alone, hands the
  room's water what lays the mist on its mirror.
- src/world/pool.ts, `begin`: with that in hand the mirror is drawn into a mirror of its own that keeps how far
  each place lies, the mist is laid on it into a second, and the sheets read the second. Without it, the lines
  that stood: the same target, made by the same words, read as it was drawn.
- src/world/air.ts, `onMirror`: the room's own pass, with its own text, over the mirror: the eye turned over at
  the water's line, a place of the mirror carried back to where it stands in the world, and the way begun at the
  water's line (the box of the room's air is cut there for that one draw and whole again after it).
- tests/world/mirror-mist.test.ts, new, five cases, with its one line in tests/QUICK-SET.txt in its sorted place.
- No number of the look file is added or changed. No shader text is changed. No standing test line is changed.
  None of the seven roofed-water files is touched. Nothing of the heart.

## The case that fails on today's order

tests/world/mirror-mist.test.ts run on main's src/world (the new file alone added): 3 failed, 2 passed, rc 1
(case-on-todays-order-raw.log). The three: "is laid on the mirror before the sheets are drawn, for an eye over
risen water ..." (expected three draws, got two), "keeps one look's waters apart from sample to sample ..." and
"leaves all as it stood where the mist's draw breaks ...". The two that pass on both: the waters of the cases are
what they are called (by `risenOf`), and "is laid for risen water alone": the flooded room's own water and a
sheet that lies in a room alone are drawn by two draws, the mirror with no depth kept and the picture reading it.
At the head: 5 passed.

## What ran at 66278f11b

- tsc rc 0 (tsc-raw-66278f11b.log); node tools/parts.mjs --check rc 0 (parts-raw-66278f11b.log).
- The 47 files of tests/world one by one: 47 files, 444 passed, none failed, 105 s (cases-summary-66278f11b.txt,
  cases-raw-66278f11b.log). Slow: lamp-follow 11 s.
- src/walk/person-coarse.test.ts not run: the head touches src/world and tests alone.

## MEASURED: every other roofed water, pixel for pixel

Stills at the preview tier, 2720 by 1530, from the build of main 71d40e9cc and from the build of the head, one
each (same-raw.txt, stills-summary.txt, the six still logs).

| view | water | main | the take | the same |
|---|---|---|---|---|
| flooded.test | the flooded room's pool | sha256 5423234d...3eb4 | sha256 5423234d...3eb4 | byte for byte; 0 of 4,161,600 pixels differ |
| sideroom.test | the side passage's water | sha256 06a454fc...c120 | sha256 06a454fc...c120 | byte for byte; 0 of 4,161,600 pixels differ |

NOT measured: the heart's water (the foot of its steps, the puddle before its altar). By the code's path it is no
risen water: tests/world/risen-water.test.ts holds it at lines 116 and 127 ("in the world as it is built is the
rising water of the escape and no other water"), so it is drawn by the lines that stood. I
drew no still of the heart: it is stopped. A still of heart.test before and after is one word away.

## MEASURED: the escape's hall (escape.test, preview, the preset escape at tick 900)

- Nothing differs over the water: every pixel that differs lies at 0.729 of the height or lower (542,589 pixels).
  No pixel is darker in the take by more than 1 of 255 (the mean of its three values); 226,160 are lighter by more than 8.
- The oval (box x 0.50 to 0.57, y 0.815 to 0.855 of the picture): main 47, 38, 25; the take 137, 125, 105. The far
  opening it mirrors (box x 0.49 to 0.54, y 0.58 to 0.70): 148, 140, 126 in both. Means of the 8-bit values.
- Pixels of the water under 25 of 255: main 26,372; the take 6,212.
- LOOKED at by me, unscored: the black oval is gone; a pale patch of the opening's mist lies in its place.

## The cost of the draw

One run each at preview, the whole still from the tick to the pixels: escape.test 533.48 s on main, 547.27 s on
the take (13.8 s more, 2.6 in a hundred). The two views that take no new draw moved by as much as 3 s between
their two runs (flooded.test 386.69 and 383.66 s, sideroom.test 232.84 and 233.97 s), so the true cost lies
somewhere under about 17 s in 533: UNKNOWN more finely from one run. What it is: one more march a sample at half
the picture's size each way, in a room with risen water alone, with the eye over it.

## The pair, unmarked (not in git; paths on this machine)

- /home/user/workspace/look-report/escape-mirror/escape.main-beside-take.png (1878 by 525: main left, the take right)
- /home/user/workspace/look-report/escape-mirror/escape.take-beside-S13.png (1878 by 525: the take left, S13 right)
- The whole stills: out/work/mirror/main-71d40e9cc-escape.test.png and out/work/mirror/take-66278f11b-escape.test.png
  under /home/user/workspace/Swamp-Temple-Expedition.

## Left open, said plainly

- The mirror of risen water holds the mist of the room the eye stands in, as the picture does; what lies past the
  room's box takes none, in the mirror as in the picture.
- 6,212 pixels of the water stay under 25: dark places the mirror truly holds (the roof's dark, the roots' shade).
  Whether any of them reads as a fault is the helper's to say.
- Disk: least 1,286 MB free on the work disk (the build of main), memory disk 2,965 MB throughout.
