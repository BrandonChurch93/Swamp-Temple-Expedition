# n4823: what take 62 of the murals would change in the signs, and what it lacks before a bake

By scenes_far_builder, Dec 13, 2026, on the deputy's note n4823. By reading only: the diff of `agent/scenes-far-bake` cb507b4de7fae7abc77893009a08ec2e3f6420b3 against its parent aba5421e4 (take 61, the murals on main), two files, `pipeline/blender/roots/shapes.json` and `pipeline/blender/roots/build.py`. Nothing was baked, built or drawn. READ unless labelled otherwise.

## What it would change in the signs, as committed (five lines)

1. Size and place: each ring sign 0.35 m across becomes 0.30 m (`order.markM` [0.175, 0.13] to [0.15, 0.11]); the field grows (`order.fieldHalfM` [0.18, 0.36] to [0.20, 0.39]) and the water's line drops from the middle to 0.36 of the field's height (`order.waterAt01`). As committed the signs would be SMALLER, which is worse for a reader.
2. Three new cut shapes, as deep as the signs, no word, arrow or numeral (note n4473, point 1; `film.sunk.way`): a hand with its forearm closed on the ring of the first sign (the start and the act); one groove 0.022 m wide from each sign's rim to the next in the order; an open doorway 0.15 by 0.20 m with two posts and a lintel under a round head with two eyes and a mouth, and a groove from the last sign up to that head (the end).
3. The water's line: a smooth wave in strokes 0.012 m long (`order.water.strokeM`; waveM 0.035 to 0.04, lengthM 0.2 to 0.16) in place of the hard-cornered strip; its cut narrower (halfM 0.02 to 0.013), its paint 0.014 m wide, duller (0.6) and in one piece, not four.
4. The paint on the signs: the counting dots flaked (`sunk.dots.flake01` 0 to 0.75) and dulled (0.6); the crescent's white flaking less (`moonFlake01` 0.35); more wear (`worn01` 0.1 to 0.3); finer flake patches (0.06 to 0.035 m); the rings' paint in 6 lanes of 288 segments (3 of 144); the green in the cuts in patches, not an even band (`mossPatch`).
5. Round the signs, not in them: the carved stones stand in a band of plain blocks of their own stone (`band`: courses 0.4 to 0.62 m), so that they read as cut into the wall and not as plates before it; the pier at their right is laid in lower, more worn, darker courses. No carved stone moves.

## What it still lacks before a bake

STATED (my record at the stop of n4588, `records/n4588-stop/STOP.md`, and the commit's message; the reasons were not derived again for this note):
- the signs back to 0.35 m: `order.fieldHalfM` [0.18, 0.36], `markM` [0.175, 0.13], `waterAt01` 0.5;
- the dots unflaked: `sunk.dots.flake01` 0 (a flaked dot is a lost count);
- the hand: no cut within about 0.115 m of the first sign's middle, and it comes to sign 1 from the lower right (as committed: `atDeg` 200, from the left);
- the door at the lower left and the groove from sign 4 to the head, placed again once the field is back.

READ:
- no case written red first; the three shapes have no rows in the register (n4473: "each is a part of the wall, in the register by the command");
- only the full set cuts the three shapes; the rough set paints its signs on an uncut stone and carries none of them;
- `way_shapes` stops the bake where a shape leaves the stone or lies in a sign. UNKNOWN whether the numbers pass those stops: the code of take 62 has never been run to its end;
- no sheet for a reader, no still, no pair.

UNKNOWN:
- whether the three shapes are what the picture's right wall shows. They come from note n4473, not from S07; I have not compared them with S07 for this note. The lead's order S1 ("the order as the picture's right wall shows it") may overrule them.
- the room: a bake of the hall and a build after it were not counted for this note; the work disk stands at 519 MB.
