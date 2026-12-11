# n4155: the four standing negatives the wall-end mend (agent/walk-wall-end cb6349523) turns red: a reading, no code

Outcome of each, MEASURED: held on main ad22a5e4e (four-lines-main-ad22a5e4e.txt), red on cb6349523
(cases-named-cb6349523.txt, cases-quick-cb6349523.txt). None changed; nothing on the branch changed.

1. src/scenes/escape/gap.test.ts:161, in the case "takes him through from every free place 0.01 m apart beside the
   gap's line, close before the door: 0.08 m beside it, where the creatures' walker stood, among them"; the
   negative's own words: "without the side he stands from 0.08 m beside the line".
   FORBIDS: in the copy of the escape without far's side (`bare`), a walker who holds W straight out from 0.08 m
   beside the gap's line, 0.55 m before the door, may not come through the round door's last gap.
   WHY THE MEND BREAKS IT: he meets the corner of the end of the corridor's wall, and the mend takes him round it:
   through. MEASURED: `through` true where false is expected; in that case the mend moved a walker where one box
   alone had refused him, that wall's end (2.60 x 2.60 x 0.30 at x 0.30 z -0.15), nothing else within 0.23 m.
   STATED: that the walk so moved was the one in `bare` (the print did not name the world).

2. src/scenes/escape/gap.test.ts:212, the case "term 3: with `units.escape.build.gapSteerInM` at 0 there is no side
   and all is as it was: the escape hands the same in every state, and a person who holds W stands where he stood".
   FORBIDS: in `bare`, from the first, the quarter-way and the last of the free places before the door, a walker who
   holds W may not come through ("as it was").
   WHY: the same wall's end, the same corner: he comes through. MEASURED: red at :212 (`asItWas.through` true); at
   every tick the mend acted in that case one box alone had refused, that wall's end. STATED: line 213 (the world
   with the number at 0 walks as `bare`) was not reached; by code neither has the side, so the mend acts alike in both.

3. src/scenes/escape/gap-angles.test.ts:252, the case "fails on a broken copy: the round end asked first everywhere;
   the side alone everywhere" (its second half, the side alone).
   FORBIDS: in the copy where far's side alone leads everywhere (as before the corner mend of batch 117), a walker
   from the hall's lane 0.55 m before the door, 11 degrees off straight toward the door's side, may not come
   through: "he stands beside the gap".
   WHY: MEASURED: red at :252 (`through` true); the first half (:250, the round first: he stands) held. STATED: the
   side leads and is left out of the mend, but the corridor wall's end, a plain box, refuses him there too, and the
   mend takes him round its corner; :253 was not reached.

4. src/scenes/flooded/throat.test.ts:146 (walk's own file), the case "fails on a broken copy: without the side he
   stands in the throat at each of the three headings, and only S frees him".
   FORBIDS: in the flooded room without the unseen side, a walker who came to stand in the throat by W from the side
   room's start at headings 275, 280 and 285 may not be freed by A or by D (each held, then W): only by S.
   WHY: MEASURED: he stands at the same three places ([1.564, -2.200, -38.351], [1.560, ...], [1.564, ...]) and is
   freed by KeyD, KeyA, KeyA where it was KeyS thrice. STATED: the sidestep's move is refused at the corner of one
   of the throat's two solids, and the mend takes him round that corner (the print did not reach this case).
