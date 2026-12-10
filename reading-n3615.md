# A reading of the kit lines copied into four unit sheets (the deputy's note n3615)

Written 6:24 PM MT, Dec 9, 2026 (from the clock), by `hands_builder`, who gathered none of the four sheets. Read on `lead/batch18` at `11cefa86b19b`. No sheet and no kit file is changed by this paper.

## What was read, and how

- The added lines of four commits, each against its parent, by git: `a00440378` (landing), `494ff99a6` (crossing), `2b1161648` (gate), `b9f28c19b` (boardwalk). MEASURED by code: 59, 53, 33 and 64 copied lines, 209 in all; each equals the kit's own line at the file and line number its label names (209 of 209), and no label has moved in the sheet since its commit.
- Each of the 209 was read by eye, in full, from the kit's own file. A kit line that stands in more than one sheet was read once and judged for each unit.
- Read beside them: addendum 013 whole, and addendum 016 from its Part A to its end. Read in part: addendum 012 (Part A and rule 6) and addendum 014 (rule 7; its long lines not to their ends). Addenda 010, 011 and 015 were not read whole.
- By code: every kit file and addendum was searched for a line that names a copied line by file and number. Figures of the copied addendum lines were held to `world/layout.json` and `config/showcase.json` of the same head.
- The one thing judged: does the line hold for that unit. A line is listed as not holding where a kit line says otherwise for the unit: a newer addendum on its topic, or a kit line that places everything the line speaks of in another area. A line that holds in part is listed with the part.
- UNKNOWN: an overrule that names no file and line number could be missed by the search. "As built" lines of addendum 013 are records of commit `a7c608f`; whether the build still does so was not read.
- The sheet's line number below is the line of the label; the copied text stands two lines under it.

## The four counts

| Unit | Copied lines read | Do not hold | Not settled |
|---|---|---|---|
| landing | 59 | 0 | 1 |
| crossing | 53 | 4 (2 of them in part) | 1 |
| gate | 33 | 1 | 2 |
| boardwalk | 64 | 3 (2 of them in part) | 1 |

## Landing

All 59 hold for the unit, but for one that is not settled.

Not settled:

- Sheet line 469, from `kit/addenda/008-the-layouts-sixth-pass.md`, line 21. It says `units.landing.build.noStop` "names the leaning post" and orders the builder to empty that list. MEASURED from the config by code: the list is empty, and its note names this rule. So the line's order is carried out and its first sentence is no longer so. No kit line says it; the config is not a kit file. Why not settled: I found no kit line to name.

## Crossing

Do not hold:

- Sheet line 160, from `kit/02-SUBJECT.md`, line 240 ("Comes near small life": frogs jump, bats burst out, the snake moves off, fish scatter). The kit places each of the four in another area: `kit/02-SUBJECT.md`, line 122 (frogs, area 1), line 124 (bats, areas 6 and 5), line 120 (the snake, area 3), line 121 (the fish, area 7). The crossing's own small life is the things that brush past (line 126), and sheet line 142 has them.
- Sheet line 534, from addendum 008, line 51 (rule 7: the stone disc's `centre`, "New value: [1.3, -1.53, 23.0]"). `kit/addenda/016-the-stone-disc-in-the-layout.md`, lines 11 and 12, has that value as "Before" and the centre now as [1.3, -1.54, 23.0]. MEASURED from the layout by code: the same as line 12.
- Sheet line 538, from addendum 008, line 53, in part. "Its top is at y -1.47, under 0.27 m of water" does not hold: addendum 016, line 21, has the new top at y -1.49 and 0.29 m. That it "overhangs the two steps below" is open: addendum 016, line 13, has "lies on that step whole or overhangs less: not measured again here". That it lies 0.01 m over the eighth step's top holds (addendum 016, line 12).
- Sheet line 542, from addendum 008, line 54, in part. "its top is 0.73 m above his feet" does not hold: with the top at y -1.49 (addendum 016, line 21) it is 0.71 m, by my own sum from the layout. The 0.91 m from his stop to its middle holds (0.906 m, by code).

Not settled:

- Sheet line 154, from `kit/02-SUBJECT.md`, line 236 ("Puts the head under the water": green murk, "small fish, sunken statues and glints of gold"). The kit has that mechanism in area 7 (`kit/02-SUBJECT.md`, line 103), its fish in area 7 (line 121), and "In the flooded room all of it is in the deep pool" (`kit/03-METHOD.md`, line 205). Yet `kit/12-SOUND.md`, line 167, names the crossing for the sound under the water, and `kit/03-METHOD.md`, line 207, tests the view under the surface on the crossing's blockout with one fish school. Why not settled: no kit line I found says what the walker sees under the surface in the crossing.

## Gate

Does not hold:

- Sheet line 140, from `kit/02-SUBJECT.md`, line 240 (the same line as in the crossing). The kit places each of the four in another area (lines 120, 121, 122 and 124 of that file); none is in area 4.

Not settled:

- Sheet line 411, from `kit/03-METHOD.md`, line 87 (small life is built by "the unit of its area"). No row of the Creatures table places small life in area 4 (`kit/02-SUBJECT.md`, lines 120 to 126). Only the insects could come there: "round the lantern (outline)" (line 125). Why not settled: whether that makes a part of this unit, no kit line I found says.
- Sheet line 431, from `kit/03-METHOD.md`, line 214 (the creatures: the spider, the alligator, small life). The spider is in area 6 (`kit/02-SUBJECT.md`, line 119) and the alligator in areas 1, 2, 2a and 9 (line 118). The small life is as above. Why not settled: the same.

## Boardwalk

Do not hold:

- Sheet line 131, from `kit/02-SUBJECT.md`, line 240 (the same line again). None of the four is in area 2 (lines 120, 121, 122 and 124 of that file).
- Sheet line 537, from `kit/03-METHOD.md`, line 157, in part. Its "close still at the film tier beside its sheet" is the view `causeway.head`, which "stands in the unit `causeway`, not in the look-sample unit" (`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, line 40). Its "the walker passes the heads at arm's length on the causeway" is read by `kit/addenda/014-the-layouts-ninth-pass.md`, line 66: his path passes the near heads' boxes at 2.5 m, and the close still is taken off the path. The head far off in `boardwalk.test` holds.
- Sheet line 579, from `kit/04-LOOK.md`, line 62, in part: four figures of the alligator's line are those of the line before the sixth pass.
  - "the line crosses the deck's width at z 39.3 to 39.6": addendum 008, lines 25 and 28, has the line re-laid and across the axis at z 37.96. By code from the layout it crosses the deck's width at z 37.48 to 38.45.
  - "from `LOOK` for x from about -3.0 to -2.3": addendum 012, line 21, names this very line and has x -3.03 to -0.97. That line is copied too, at sheet line 743.
  - "from `S02` for x from about -1.6 to -1.2 and from about 0.8 to 3.4": addendum 008, line 30, has the frame of `S02` take the line in from x -1.96 to its end, with the deck hiding none of it.
  - "on its last leg, toward [7, -1.2, 28.5]": addendum 008, line 25, has the line end at [4.4, -1.2, 28.5].
  - The rest of the line holds. MEASURED from the layout by code: both cameras' places, the deck's end at z 40 and the curtain at z 44.5.

Not settled:

- Sheet line 523, from `kit/03-METHOD.md`, line 87, as at the gate: no row of the Creatures table places small life in area 2. Why not settled: the same.

## Lines that read against each other, named and not settled by me

- `kit/04-LOOK.md`, line 62, against addendum 008, lines 25, 28 and 30. Addendum 012, line 21, says line 62 is "read with" it for one of the four figures. No addendum names line 62 for the other three.
- `kit/02-SUBJECT.md`, lines 103 and 236, against `kit/12-SOUND.md`, line 167, and `kit/03-METHOD.md`, line 207, on the head under the water in the crossing.

## Remarks, not counted

- Some copied lines hold and speak of another unit's place, as the far end of a rule whose entry lies in this unit's area. Landing: sheet lines 493, 497 and 501 (addendum 008, lines 29 to 31: the alligator's line in the crossing and in the views of the look sample and `alligator.test`). I list them as holding.
- The lines of `kit/12-SOUND.md` were judged by the units their rows name, not against the stop on sound buying.
