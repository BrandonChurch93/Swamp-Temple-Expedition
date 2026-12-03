# Cue check: `sound/cues.json` read against the walk table

Read Dec 2, 2026, 10:06 to 10:11 PM MT. Cues: `origin/main` `01fd594`. Table: `origin/agent/walk` `c77d963ae8858a84052f4d5ad46821aa1af11f73`, fetched at 10:06, 10:10 and 10:11 PM MT and the same each time; its `src/walk/` is equal to `71592c4`. W = line of `src/walk/WALK.md`, S = line of `kit/02-SUBJECT.md`. MEASURED = by code; STATED = read by eye. The map of cues to rows is mine, one reader's (STATED); its ids are checked by code against W (MEASURED: all found).

## Counts (MEASURED from the map)

- Cues read: 160, in ten sections (A 19, L 17, C 20, F 19, H 25, P 15, M 19, E 16, B 5, U 5).
- No event: 36. With an event: 124 (Must 88).
- With a row that sets it off: 101 (Must 77). Set off by a hand input only, named in no row: 8 (Must 5). No row: 15 (Must 6).
- Findings: (a) 8 lines, (b) 3 lines, (c) 9 lines.

No event (bed, life at random, or not bought): A01 to A12, A14, L01, L02, L04 to L10, L13 to L17, C13, F13, F14, H23, B02, B03, B04, U01, U02. A13 and A15 to A19 are beds that an event starts; I counted them with a row (`flooded.foot:duck`, `heart.freed:take:idol`, `escape.boat:look back`).

## Ruled already: is it in the head I read?

- M16, the catch drops and holds: no. W314 has "each pull draws its ring"; no catch.
- M17, out of turn every catch lets go and the order starts again: no. W458 still says "What a pull out of that order does is in no source: the table has no row for it".
- M15, the ring runs back when the hand lets go: no row and no words.
- M19, the far door opens when the fourth catch holds: the door opens at the fourth pull (`flooded.three:pull:Ring, back wall left head`), with no catch.
- M09 to M11, one cut drops one log: no. `logrun.sill:cut:ropes` leads to `logrun.felled`, "the ropes cut, the logs down".

## Findings, Must first

(a) A cue with no row that sets it off:

1. Must. F16 "Head comes up", "Water streams off and the air comes back." Its row `flooded.under:rise` is off the outline: `flooded.under:pull:Ring under the surface` leads to `flooded.one`, "one ring pulled", and the wall rings follow with the head never up. A13 "Under the water" would not end.
2. Must. P02 "Stone lands in water", P03 "Stone hits stone and skitters" (Should: P01, P04; Could: P05): no act picks up, drops or throws a loose stone. "Loose things" has one row, `sideroom.cell:read:journal`; `world/inventory.json` gives it all areas.
3. Must. H12 "Blade on stone", "A miss, or a wall."; H13 "Blade bites wood" (Should: H14 "Blade through water"; Could: H11 "Cuts reeds"): no act is a swing that misses or cuts something else; `roots.opening:hit:spider` always lands.
4. Must. H16 "Machete dropped on wood", H17 "Machete dropped on stone", H18 "Machete dropped into water", H24 "Lantern set down or dropped on wood", H25 "Lantern set down or dropped on stone" (Should: H19, P12, P15): set off only by the hand inputs `set down`, `lose` and `pick up` of `step.ts`. No row names them, and no state says wood, stone or water, so the table cannot tell which cue.
5. Must. E08 "Roof breaks open", "Hall of roots."; E12 "The temple sinks"; E13 "Giant air bubbles break the surface"; E14 "The wave", "A surge over the causeway and through the trees." (Should: E15 "Wave reaches the boat", E16): all hang on one act, `heart.freed:take:idol`, by the row "Collapse, sinking and the wave" (W422: "room by room as the walker runs"). No row sets them off where they happen (`escape.roots`, `escape.forecourt`, `escape.flight`, `escape.boat`, `escape.away`). C05 has a row at `escape.boat`; these have none.
6. Should. L12 "One bat passes", "Inside, now and then.": no beat of its own.
7. Should. P09 "Old iron tools", "Picked up or dropped. The explorer's camp."; Could. P10 "Bones shift": `sideroom.cell` has no act but `read journal`.
8. Should. F17 "Hand through water", "Anywhere in water.": no act; only the fish beat at `flooded.foot:duck` names the hand.

(b) A row that goes against its cue:

1. Must. M19 "Far door opens", "The slab lifts and water sluices through the gap." Row `flooded.three:pull:Ring, back wall left head` leads to `flooded.open`, "four rings pulled, the far door sunk"; W314 "the far door sinks and stays down". Three lines read against each other, and I settle none: the cue (lifts); `world/layout.json` "Travel: sinks 2.6 m into the floor when the rings are pulled in order" and "The far door sinks (4 s)."; S102 "the far door opens". It needs a ruling.
2. Must. P11 "Stone disc lifted out of the shallows", "Mud lets go, water runs off." Row `gate.socket:fetch:disc` (W179), "It puts the disc in the hand", gives the disc at the gate with no shallows.
3. Must. M10 "Rope snaps", "After the cut."; M11 "Log crashes down": one row, `logrun.sill:cut:ropes`, fells three logs at once (ruled, above).

(c) A point the table marks as open, or as a reading, where a cue says what happens:

1. Point 3 (W458, W459): M17 "Wrong order", "Every catch lets go at once." says what a pull out of order does (ruled, above).
2. The crossing's "Flash and set-back" row (`crossing.climb:caught`), which the inventory does not list: U04 "The flood, and a fall off the broken end of the boardwalk into the water." names it. The row stays.
3. Point 6 (W461, `escape.logrun`): M06 "The gate, and again in the escape."; M08 "Round door slams shut", "The escape." They agree with the reading.
4. Point 18 (W464): C05 "Alligators thrash away", "Tail slaps and splashes as the wave reaches them. The escape." agrees: more than one, and the wave.
5. Point 23 (W456, W457): L11 "Hall of roots, once." agrees with one burst. L12 is the beat left out, (a) 6.
6. Point 24 (W453): C06 "Under the water, during the crossing." agrees; "in the middle of the crossing" is in no cue.
7. The torrent (W463): E05 "A wall gives way to water" and E04 "A hard jet." say what the world does. No cue has the walker hit or slowed.
8. The landing wake (W452): C01 "The boardwalk, and the wake in the film's opening." The row is at `landing.boat`; they agree if the film opens there.
9. Point 17 (W460): P07 "Journal pages turn" is in the row; P08 "Journal closed" is not. Points 4, 5 and 12: no cue says more (M06, B05 agree).

Loose fits that I counted as a row (STATED): M03 "Disc locks", M04, M05, M07 "Round door stops" all sit on `gate.fitted:turn:disc`, and M02 "for as long as you turn" gives the turn a length the row does not have; C14 "Spider hiss" on `roots.cutWebs:back`; M12 on `logrun.sill:cut:ropes`; P13 "Roots let go of the idol" on `heart.altar:cut:roots`, though it may belong to the lifting; F06 in the flooded room on `roots.far:walk`, since no act wades the ledge between rings; B01 "Bow nudges the dock" on the first state `landing.boat`, which no act sets off.

## Not checked

- No sound was heard and no sound tool run. The keys `seconds`, `files` and the credits of the cues were not read against anything.
- The table was read through W, which the copy script wrote from the data (byte for byte at `71592c4`, measured in the walk check). The area files were not read again for this check.
- Rows that have no cue were not looked for.
- Any push to `origin/agent/walk` after 10:11 PM MT.
