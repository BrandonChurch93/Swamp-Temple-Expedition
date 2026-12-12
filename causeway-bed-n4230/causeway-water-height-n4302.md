# If the causeway's water stood close under the way: what it would touch

Asked by the deputy's note n4302 (Dec 11, 9:52 PM MST). Reckoned only: nothing was changed, nothing was run but
reading and one sum over `world/layout.json`. Read at main `1d92cb6990ce6c7aafde7c5b4488446d7b83b88c` (main has moved
since; not chased, on the deputy's word of n4295). Labels: MEASURED (a number from the files by code), STATED (a line
read in a file), UNKNOWN.

The water now: top y -1.20 (the two sheets' boxes, centre -1.21, 0.02 thick). The way: top 0.0. "Close under the
way" is not a number yet: how far under the way S04 has the water is UNKNOWN in metres (not measured by me). So the
list is given by height: what a water at height h touches as h goes up from -1.2.

## Heights, MEASURED from the boxes of area 3 (tops, in metres)

| top | thing | layout line |
|---|---|---|
| -1.20 | Flight step 6 (the layout's note: "step 6 is awash") | 1664 |
| -1.10 | Plinths of the two far heads | 2025, 2044 |
| -1.00 | Flight step 5 | 1569..1740 |
| -0.80 | Flight step 4 | |
| -0.60 | Flight step 3; the two fallen heads' boxes (they reach -2.2 to -0.6) | 2101, 2120 |
| -0.40 | Flight step 2 | |
| -0.20 | Flight step 1 | 1569 |
| 0.00 | Paved way; both wings of the head platform | 1892, 1854, 1873 |
| +0.10 | Flight side walls | 1816, 1835 |
| +0.25 | Kerbs | |

Outside area 3: the boardwalk's deck and the landing's floor stand at -0.7 (`floor_y`, lines 651, 1058); the bed
the crossing is waded on at -2.2 (line 1117), so a wading walker's eyes stand at -0.55 (eye 1.65, line 15).

## The list, largest first

1. THE SITE HAS ONE WATER HEIGHT, NOT THE CAUSEWAY'S OWN. `world/layout.json` line 17 (`water_level_y` -1.2 for the
   whole file) and the same number for areas 1, 2, 2a, 3, 4 and 7 (lines 75, 686, 1093, 1564, 2277, 4207); line 96's
   note says one height for the whole site on arrival. The causeway's two sheets (lines 1759, 1778: x 1.4..9.0 on
   each side, z 4..21.75) meet the crossing's sheet at z 21.75 (line 1098) and the gate's two at z 4 (lines 2320,
   2339). Raised alone, the causeway's water stands as a step against both, and the step at z 21.75 lies in S04's
   own view (its camera stands at z 24.55, in the crossing). Raised with the whole outside: line 3 below.
2. THE LOOK DRAWS THE WHOLE OUTSIDE OVER ONE PLANE (look's files). `src/world/index.ts` 163-166 and 314-315 take
   the height of the first outside area that has one; from it come the mirror's cut and turn
   (`src/world/outside.ts` 1160, 1163), the surfaces' water line (1056), the sky's foot (1086), the fog (1150) and
   the far trunks' feet (1067). `tests/world/water-drawn.test.ts` 44-45 holds every outside area's height to that
   one number: it goes red if the causeway alone differs. That changes what a test proves.
3. THE WALK, IF THE WHOLE OUTSIDE RISES WITH IT. The crossing is waded waist-deep on a bed at -2.2
   (`waist_deep_m` 1.0, line 18; path, line 1459). Any rise ends "waist-deep"; above -0.55 the wading walker's head
   is under (`src/walk/steps.ts` 134); above -0.7 the boardwalk's deck and the landing's floor are under.
   THE ALLIGATOR: it lives in areas 1, 2 and 2a only (`kit/sheets/crossing.md` 78). It reads no height of its own:
   it reads whether the walker is in water (`src/creatures/alligator/wet.ts` 35-37), and the walker's water is the
   sheet under his feet (`src/walk/state.ts` 341, 409). So a rise of the causeway alone does not reach it; a rise of
   the whole outside lifts its water with the sheets. STATED from reading; nothing run.
4. THE FLIGHT. Steps 1 to 6, tops -0.2 to -1.2 (lines 1569..1740; the note at 1585: "Steps 1 to 5 are dry, step 6
   is awash, 7 to 10 are under water"). The path leaves the water at y -1.2, z 21.75 (line 2180; the openings at
   1430, 1517). Each 0.2 m of rise puts one more step under. The causeway's sheets overlap the flight by 0.6 m on
   each side (x 1.4..2.0), so a walker on that strip of a drowned step reads water (`src/walk/state.ts` 409);
   `src/walk/areas/03-causeway.ts` 9 and 31 name the state "out of the water, on the flight".
5. THE MADE FILES OF THE CAUSEWAY.
   - The two fallen heads: `src/scenes/causeway/sample/checks.ts` 2182 holds each "half out of the water", 2181
     holds its foot to the bed and the water; cases `fallen.test.ts` 441 and `before.test.ts` 151. By the layout's
     boxes the heads' tops stand at -0.6: at about that height the check goes red, and both poses and their mounds
     (checks.ts 1796: a mound lies under the water) would be made again. The made stone's own reach: UNKNOWN, not
     measured here.
   - The far heads' plinths (top -1.1) go under at any rise over 0.1 m; the heads on them reach -1.1 to 1.4, so
     the water climbs the stone. Line 2041's note, "Stands in the water beside the causeway (picture 04)", holds.
   - The paved way, the wings and the side walls keep 0.2 m over a water at -0.2, 0.0 over one at 0.0. The notes
     that give the number: line 1566 "Deck 1.2 above the water (CHOSEN; inventory 1.0 and 1.2)" and line 1870
     "Retaining wall 1.2 above the water (inventory)".
   - The vines' fallen pieces: `tests/scenes/causeway-vines.test.ts` 193 reads the area's number and 215-216 hold
     each lying piece across it. Whether the made pieces still cross a higher water: UNKNOWN.
   - Following by themselves, since they read the layout: the shore's feet (`src/world/shore.ts` 24-30,
     `tests/world/shore.test.ts` 25), the bed (`sample/head.ts` 329, `sample/bed.test.ts` 56), the cover count
     (`sample/cover.ts` 92).
6. KIT SENTENCES, RULINGS AND COPIES OF THE NUMBER. `kit/02-SUBJECT.md` 63 and `kit/sheets/causeway.md` 40: "Deck
   ESTIMATED 1 m above the water." The layout's ruling for the escape, lines 7569 and 7627-7628: outside, the swamp
   holds at y -1.2 and the causeway holds. Copies of the number in the kit's sheets: `kit/sheets/causeway.md` 707,
   730, 731, 768; `kit/sheets/crossing.md` 669, 704, 710; `kit/sheets/alligator.md` 351. `tools/lib/world-core.mjs`
   138 reads the file's one height to measure the walk.

## Lines that read against each other (named, not settled)

- Layout line 1566 ends "Escape: ... the water rises over the deck"; lines 7569 and 7627 rule that outside the swamp
  holds at y -1.2 and the causeway holds.
- S04's solved camera (line 2213) stands at y 0.947, z 24.553: 2.15 m over the crossing's water and 1.50 m over a
  wading walker's eyes at that place (-0.55), with no floor of the layout under it. S04 shows the way from above at
  a place where the walker's eyes stand 0.55 m under the way. Whether S04's close water comes of the water's height,
  of the camera's height, or of both: UNKNOWN.

## What was not done

No file of the repo changed. No draw. No test run. The numbers in the table come of one sum over the boxes of area 3;
the lines named were read, not run.
