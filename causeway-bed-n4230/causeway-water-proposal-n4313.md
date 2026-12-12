# The causeway's water: a measured proposal (note n4313, the lead's word of Dec 11, 10:17 PM MT on ASK 52)

Report 104. Nothing built, nothing changed: every number below is read from files as they stand at main `1d92cb699`, or cast in memory
by `px/propose.py` (output `px/propose-1d92cb699.txt`; a first pass, kept, in `px/propose-first-pass-1d92cb699.txt`). Labels: MEASURED
(a number a command gave), STATED (read in a file or seen by eye in a picture), UNKNOWN. The word in the layout's field
`water_level_y` and in quoted lines is the files' own; in my words it is "height".

## 1. The height read from S04

How it was read (by eye on 2x crops of the approved picture at its full 2720 x 1530, rows counted at full size; the camera is the
layout's solve for area 3, focal 1845.4 px at full size, 434.2 at 640 wide):

| Reading at the near end of the paved way | left | right |
| --- | --- | --- |
| lip of the water outside the kerb, row | 1165 | 1165 |
| lip of the paving inside the kerb, row | 1167.5 | 1177.5 |
| top front edge of the kerb's end, row | 1107.5 | 1122.5 |

- The kerbs' inner faces stand about 810 px apart there: 5.0 m from the camera if the paving is 2.2 m wide (4.66 m by the 2.8 m over
  the kerbs; the layout has 4.55 m). At that depth 26 px is 0.065 m.
- So in S04 the water outside stands at the top of the paving, y 0.0, within about 0.07 m, and 0.10 to 0.16 m under the kerbs' tops
  (the layout's kerbs: 0.25). STATED, read by eye; the sums MEASURED.
- Far readings, weak: the feet of the two far heads at rows 207 and 205 of the 640-wide copy give y -0.38 and -0.29 at z 5.5. The
  camera's fit is 19 px at worst at 640 wide, which is about 0.8 m at 19 m: these two carry little.
- Spread: -0.4 to +0.15 over all readings; the strong near ones 0.0, give or take 0.1.
- What S04 shows beside that (STATED, by eye): the outside water pours over a lip at the head of the flight on both sides, flush
  with the top step (about z 20); the paving is wet with puddles and water runs over the steps; no dry wing shows; the far heads
  stand in water.

Pictures that read against each other, neither settled by me:

- S04 against S03 (the crossing): S03 shows the head platform's retaining wall dry about 1.2 m over the swamp, the steps dry and no
  falls. Two bodies (the swamp at -1.2, a pool behind the wall at about 0.0) would fit both pictures; one height fits only one.
- S04 against S05 (the gate): S05 shows wet paving across the whole bottom of the frame and no open water beside the way. From
  `gate.test` the layout as it stands puts 0 px of water in frame; a body at 0.00 puts 10,897 (see 3).

## 2. Whether world/layout.json holds the swamp's height as settled

Yes, by a ruling of the manager, for the whole site; the sheets themselves carry the label CHOSEN. Lines of `world/layout.json`:

- 17: `water_level_y` -1.2 for the file; the same field in areas 1, 2, 2a, 3, 4 and 7 (lines 75, 686, 1093, 1564, 2277, 4207).
- 96, the landing's sheet, basis CHOSEN: "One water level for the whole site on arrival: y -1.2."
- 1566, area 3: "Deck 1.2 above the water (CHOSEN; inventory 1.0 and 1.2). Escape: ... the water rises over the deck."
- 1870, the wings: "Retaining wall 1.2 above the water (inventory)..."
- 7847 to 7856, choice 4, who: manager: "Water level and the height of the deck and dock"; why: "Pictures 02 and 03 both show six
  risers. One level for the whole site."; ruled: "Accepted as recommended: water 1.2 m below the deck; dock deck 0.5 m above the
  water."
- 7569: "RULED: outside, the level of the swamp holds at y -1.2 and the causeway holds. The temple goes down." 8085 says the same
  under `rulings`. 7627 to 7628: area 3 in the escape, `water_level_y` -1.2.

The kit's words on it:

- `kit/00-README.md` 37: the layout "beats an ESTIMATED size read off a picture (`settled`, SP4)"; `kit/02-SUBJECT.md` 524, SP4:
  "Sizes: `world/layout.json` wins over an ESTIMATED size read off a picture."
- `kit/02-SUBJECT.md` 74: "The World Layout is ruled and final (the manager's rulings of Dec 1, 2026, 11:18 PM MT and 11:29 PM MT...)".
- `kit/02-SUBJECT.md` 63 and `kit/sheets/causeway.md` 40: "Deck ESTIMATED 1 m above the water."
- SP16 (`kit/sheets/causeway.md` 350, 407): outside, the swamp's height holds and the causeway holds.
- `kit/07-QUALITY-BAR.md` 135 and 149: `crossing.test` and `causeway.test` are raised cameras; `causeway.test` is S04's camera.

Lines that read against each other: the kit's table has the deck "ESTIMATED 1 m", the layout 1.2 (choice 4 names both and rules
1.2). S04 read as in 1 has the deck 0.0 to 0.1 over the water. By SP4 and choice 4 the layout's 1.2 stands against S04's reading:
a causeway body at another height changes a ruled choice ("One level for the whole site") and so, by the lead's own word, "needs
the word of Brandon". The escape's ruling (7569, SP16) names -1.2 outside; whether it binds a causeway pool on arrival is UNKNOWN.

## 3. A water body of the causeway alone

Two plans were cast, at three heights h (-0.40, the low end of the spread; -0.10; 0.00, S04's near reading):

- A: the causeway's two sheets lifted to h and kept to the area's near bound, z 21.75, held outside the flight's side walls.
- B: the upper sheets end at z 20, the front of the wings, where S04 has its lip; the strip z 20 to 21.75 beside the flight keeps
  a sheet at -1.2 (two sheets more: seven become nine).

### Where the edges would stand (STATED from the layout's lines)

| Edge | Stands at | What stands there now | Open, each side |
| --- | --- | --- | --- |
| Inner | x 1.4, z 4 to 20 | the deck's flank, top 0.0; kerb to 0.25 | none |
| Near, A | z 21.75, x 2.4 to 9; the crossing's sheet begins there (x to 10, top -1.2) | nothing: the causeway's bed ends at z 20 | 6.6 m by h + 1.2 |
| Near, B | z 20 | the wings' front, x 1.4 to 5, top 0.0 | 4.0 m (x 5 to 9) by h + 1.2 |
| Beside the flight, A | x 2.4, z 20 to 21.75 | the side walls, top 0.1 | none while h is under 0.1 |
| Far | z 4; the gate's sheets begin there (x 5.5 to 9, top -1.2) | forecourt paving, x to 5.5, top 0.0 | 3.5 m (x 5.5 to 9) by h + 1.2 |
| Outer | x 9, z 4 to 21.75 (A) or 20 (B) | nothing; the world's one open plane lies beyond at -1.2 | 17.75 m (A), 16 m (B) by h + 1.2 |

Open edge in all: 55.7 m (A), 47.0 m (B). At each open edge a wall or bank would have to be made, or the upper water stands
upright on nothing. As the layout stands the sheets also run under the flight's outer 0.6 m (x 1.4 to 2.0, inside the steps): a
sheet lifted with its plan unchanged lies over steps 1 to 5 there, 0.1 to 0.9 m deep at -0.10 (0.2 to 1.0 at 0.00), and the walk
reads the highest sheet over the feet (`src/walk/state.ts` 341, 409): the walker would wade on the flight's edges. A and B both
keep the upper water off the flight.

### What the eye sees from the judged views (MEASURED: pixels of 230,400 first met, 640 x 360)

| View | As it stands | A -0.40 | A -0.10 | A 0.00 | B -0.40 | B -0.10 | B 0.00 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `causeway.test` (S04): water | 87 | 2,985 | 4,760 | 10,738 | 2,985 | 4,395 | 9,453 |
| `causeway.test`: open near face | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `crossing.test` (S03): causeway's water | 8,006 | 7,555 | 7,420 | 8,287 | 4,774 + 3,008 low | 5,206 + 3,008 | 5,993 + 3,008 |
| `crossing.test`: open near face | 0 | 10,285 | 15,839 | 17,423 | 6,561 | 9,326 | 10,242 |
| `gate.test` (S05): water | 0 | 1,405 | 7,966 | 10,897 | 1,405 | 7,966 | 10,897 |

- S04 itself holds about 14,100 px of water beside the way at this size (12,300 to 16,000; report 103). With the wings kept, only
  0.00 comes near it (10,738, 76 percent); at -0.10 the wings, 0.1 m proud, hide most of it (4,760, 34 percent).
- The near seam is the one the eye meets, and from `crossing.test`: in A an upright gap of up to 17,423 px (7.6 percent of the
  frame) where S03 has a dry wall; in B the wings are that wall for x 1.4 to 5 and the gap left is x 5 to 9 each side (10,242 px
  at 0.00), where the wall would have to be carried on to x 9. B is the plan that fits S03.
- The far seam (z 4) and the outer one (x 9) show no upright face and no lower water beyond them from any of the three views: 0 px
  MEASURED (the open plane beyond x 9 is seen from `crossing.test` as it stands, 2,610 px, and is hidden behind the upper water in
  every case but 106 px at -0.40). The upper sheet's own outer edge would stand inside S04's frame from z 4 to about z 12 (by the frame's width; what hides it
  there was not cast).
- A correction to report 102 and my mail of 9:58 PM: I wrote that the seam at z 21.75 lies in S04's view. It does not, for a body
  held outside the flight's walls: 0 px at all three heights. The first pass, with the sheets' plan unchanged, met 4,017 px of open
  face at -0.10 and 6,876 at 0.00, all of it over the flight's own steps, and 0 at -0.40.

### Each thing it touches, before and after (STATED from the layout; sums MEASURED)

| Thing (layout line) | Now, water -1.20 | -0.40 | -0.10 | 0.00 |
| --- | --- | --- | --- | --- |
| Paved way, top 0.00, over the water | 1.20 | 0.40 | 0.10 | flush |
| Kerbs, top 0.25, over the water | 1.45 | 0.65 | 0.35 | 0.25 |
| Wings (1854, 1873), top 0.00 | 1.20 over | 0.40 over | 0.10 over | flush |
| Flight's side walls, top 0.10 | 1.30 over | 0.50 | 0.20 | 0.10 |
| Steps of the flight, tops -0.2 to -1.2 (1569 to 1740), A and B | six risers dry over the water, step 6 flush | the same: the lower water stays at the foot | the same | the same |
| Steps, if the sheets' plan is unchanged (outer 0.6 m) | none wet | steps 3 to 5: 0.2 to 0.6 deep | steps 1 to 5: 0.1 to 0.9 | 0.2 to 1.0 |
| Far plinths (2025, 2044), top -1.10 | 0.10 over | 0.70 under | 1.00 under | 1.10 under |
| Far heads, -1.10 to 1.40 | wholly out | 0.70 under, 1.80 out | 1.00 under, 1.50 out | 1.10 under, 1.40 out |
| Fallen heads' boxes (2101, 2120), -2.20 to -0.60 | 1.00 under, 0.60 out | top 0.20 under | top 0.50 under | top 0.60 under |
| Bed (1797), top -2.20: depth of water | 1.00 | 1.80 | 2.10 | 2.20 |
| Near plinths and heads on the wings | untouched | untouched | untouched | untouched |
| Sheets of the outside | 7 | 7 (A), 9 (B) | 7, 9 | 7, 9 |
| Sheets answered "the open water" (reckoned from `water-drawn.ts` 99 to 102, not run) | 7 of 7 | 5 of 7 (A), 7 of 9 (B) | the same | the same |
| Heights among the outside areas | 1 | 2 | 2 | 2 |
| Water in `causeway.test`, px | 87 | 2,985 | 4,760 (A) | 10,738 (A) |

- The fallen heads: `src/scenes/causeway/sample/checks.ts` 2182 faults a stone whose highest point is not over the water. By their
  boxes both lie whole under at any h from -0.6 up; to stay "half out of the water" each would be raised by the rise, on a higher
  mound (1796: the mound stays under). How the stones themselves reach inside their boxes: UNKNOWN, not read. Two fallen heads
  are already open with the lead; I touch nothing there.
- The far heads standing in water is what S04 shows.
- The walk's wading: unchanged. The crossing is waded on its bed at -2.2 under -1.2, `waist_deep_m` 1.0 (layout 18, 1117); the
  walker leaves the water at step 6's top, z 21.75 (2180), as now, in A and in B.
- The alligator's water: unchanged. It lives in areas 1, 2 and 2a (`kit/sheets/crossing.md` 78) and reads only the water the
  walker stands in (`src/creatures/alligator/wet.ts` 35 to 37).
- Look's one plane: the open water takes one height, that of the first outside area with water (`src/world/index.ts` 163 to 166),
  -1.2 before and after. A sheet off that line is answered 'its own triangles', "it stands at a height of its own and is drawn as it
  stands" (`src/world/water-drawn.ts` 100): the upper body would be drawn without the open water's look unless look gives it one,
  and the dimming of what lies under water (`src/world/surfaces.ts` 1319 to 1324) follows the one line at -1.2, so the far plinths
  and the heads' lowest metre under the upper water would not dim. Nobody but look writes under `src/world/`.
- `tests/world/water-drawn.test.ts`: line 43, `sheets.length` 7, becomes 7 (A) or 9 (B); lines 44 and 45, the set of the outside
  areas' heights equal to the one `water.waterY`, becomes two heights if area 3's field carries h; if the field stays and only the
  sheets rise, 44 and 45 hold and lines 48 and 49 fail for the two upper sheets.
- The escape: `src/scenes/escape/sinking.ts` 138 to 139 throws when the outside areas do not share one height ("does not give the
  areas outside the temple one height of the swamp"). The boat's carry "to the foot of the causeway flight" lies in the lower water:
  unchanged.
- `world/layout.json` itself: the two sheets (1759, 1778), area 3's field (1564) or a new field for the body, two sheets more in B,
  and walls for the open edges. `world/` is not mine to write.

## 4. The wings left as they are and the swamp's one height raised

- From `causeway.test`: 9,480 px at -0.40 and 17,249 at -0.20 (report 103; water over the flight's steps counted, as S04 shows it); S04's 14,100 falls between; no seam anywhere, and the tests of one height hold.
- It moves the file's field and six areas' (17, 75, 686, 1093, 1564, 2277, 4207) and choice 4: the dock's deck goes from 0.5 over to 0.3 or 0.5 under, the crossing's wade from 1.0 to 1.8 or 2.0 deep (the walker's eyes, -0.55, under), S03's dry wall from 1.2 to 0.4 or 0.2, and the flooded room (choice 17, "at the swamp level") and SP16's -1.2 are touched.

## 5. Which tests would change, and what each proves today

| Test | Proves today | Under a causeway-alone body |
| --- | --- | --- |
| `tests/world/water-drawn.test.ts` 41 to 50 | seven sheets outside; every outside area at the one height of look's open water; each sheet answered "the open water", each corner at that height | 43 (B), 44 and 45, or 48 and 49: changes what it proves, the lead's ruling |
| `src/scenes/causeway/sample/fallen.test.ts` 441 with `checks.ts` 2181 to 2182 | each fallen stone rests on the bed or the silt and stands half out of the water | red by the boxes at h -0.6 and up, unless the stones are raised |
| `src/scenes/causeway/sample/before.test.ts` 151, 198 | the same for the heads fallen before; each mound under the water | the same; the mounds hold |
| `src/scenes/causeway/sample/bed.test.ts` 56, 132 | the beds are the floors under the area's lowest water; the bed lies under it | holds (in B the lowest water is the strip at -1.2) |
| `tests/scenes/causeway-vines.test.ts` 193, 215 to 216 | a cut length lying beside the way floats: lowest point under area 3's `water_level_y`, highest over it, where the layout has water | follows the field: the lengths' rest heights would move with it |
| `tests/world/shore.test.ts` 25 to 34 | the shore's feet are the still things that cross their area's `water_level_y` | follows the field: which things are in the set changes (the far plinths' tops fall under the height); not reckoned by name |
| `tests/scenes/ground-kinds.test.ts` 51 | a floor whose top is over its area's `water_level_y` names a dry kind, else a wet one | holds under 0.00; at 0.00 the floors at 0.0 turn wet |
| `src/scenes/escape/sinking.test.ts` 201 to 213, `sinking.ts` 138 to 139 | in the escape one sheet of the swamp over each point, at the route's first area's height; the outside areas share one height | throws if area 3's field differs |

Untouched, read: the crossing's and the boardwalk's models tests (their own areas' heights), the alligator's, the flooded room's,
the pool's. `tools/lib/world-core.mjs` 138 reads the file's one field for which legs are waded: unchanged while line 17 stays.
No test was run for this report and none was changed.

## What I would put to the lead (a lean, not a ruling)

If a causeway-alone body is taken: plan B at 0.00 to -0.10, because B alone keeps S03's dry wall and the flight's six dry risers
and its upper water comes nearest S04's count; its costs are 47 m of open edge to wall (the 8 m at z 20 face `crossing.test`), two
heights outside (look's plane, `water-drawn.test.ts`, the escape's one-height throw), the fallen heads raised, and 8,000 to 10,900 px
of water in `gate.test` where S05 has none. It changes choice 4's "One level for the whole site".
