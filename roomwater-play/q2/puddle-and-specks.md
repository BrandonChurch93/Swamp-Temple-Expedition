# Room waters, Dec 11: the heart's puddle under the flood's look, and the white specks (notes n4282, n4288)

Words: MEASURED (by code, here), STATED (another's word), RECKONED (worked out, not tried), UNKNOWN.

## 1. The heart's puddle wearing the flood's look (n4282 point 4)

Measured on the tree of `agent/roomwater-flood-sheet` c76e859938034ab4aa96d653b2811eeb0ace5143 (landed as batch 140,
main 7c345c1e0), by two scratch files that are not in the repo (they step the walk and read `risenOf`,
`wetRoomOf`, `roomSheetsOf` of src/world/pool.ts): preset `escape`, seed 1936, no inputs, 60 ticks a second.

| escape tick | flood's top (m) | the heart's water | what wears the flood's look |
|---|---|---|---|
| 0 | -1.2000 | the puddle before the altar, -0.99, its own look | nothing in the heart |
| 58 | -1.1100 | the puddle; reads risen (the flood is within 0.12 m under it) | the flood and the puddle |
| 139 | -0.9842 | the flood stands over the puddle and is the heart's top water | the flood; the puddle is still one of the room's sheets, under it |
| 213 | -0.8693 | the flood alone (the puddle is more than 0.12 m under) | the flood |

MEASURED: the flood rises about 0.00155 m a tick there. The puddle wears the flood's look while it is not yet
covered for ticks 58 to 138 (81 ticks, 1.35 s), and stays among the sheets under the flood for ticks 139 to 212
(74 ticks, 1.23 s): 155 ticks, 2.58 s together.

Which still shows it. MEASURED: none of the standing views. `heart.test` is preset `heart` (same bytes before and
after the flood sheet); `escape.test` and `escape.walker` stand in the hall at tick 900; `npm run still --view`
steps only the view's own preset.

Does a take show it. MEASURED on the one whole take I hold (out/work/takes/whole.take.json, preset `start`, seed
1936, 41,152 ticks, 20,577 frames; the escape begins at its tick 34,272, so escape tick 58 is take tick 34,330):
the walker stands at the altar (head -0.10, 0.65, -46.00) facing the tree, and the puddle (0.05, -0.99, -43.9,
2.3 m by 0.6 m) is behind him. Of 441 points spread over the puddle, projected into his eyes at 58.84 degrees
of height and 16 by 9: 0 are in the frame at every tenth tick from take tick 34,320 to 34,430, which covers
the whole of the uncovered span (escape ticks 58 to 138). He turns; the first points enter at take tick 34,440
(escape tick 168: 6 of 441, at the bottom edge), 126 of 441 at 34,470, and the puddle leaves the sheets at
34,485. In those 45 ticks (frames 17,220 to 17,243) the flood already stands 0.05 to 0.12 m over the puddle.
UNKNOWN: whether the covered puddle shows through the flood in those frames; no frame of them was drawn (a
film render is stopped, and `npm run still` plays no take). What hides the puddle from the eyes (the altar,
the walker's own hands) was not reckoned. Another take with the walker facing the door sooner would show it.

Can the heart's own block be kept until the flood covers it. RECKONED yes, not tried: one condition in
`risenOf` (src/world/pool.ts, look's file): a sheet that lies over many rooms makes a room read risen only
when it stands at or over the room's top water. Then the heart reads risen from tick 139 and not from tick 58.
What follows from it, RECKONED: from tick 58 to 138 the flood's sheet under the puddle is then drawn by the
heart's own water look; and the covered puddle (ticks 139 to 212) would still be one of the room's sheets
unless `roomSheetsOf` also leaves out a sheet that lies under another. The heart's waters are hero's. It
needs its own branch from main, look's line, and added cases in tests/world/risen-water.test.ts.

## 2. The white square specks (n4282 point 3)

MEASURED (scratch file projecting every particle into `escape.test`'s camera at tick 900): the squares are the
particles of my four sources (src/scenes/escape/torrents.ts, numbers in `units.escape.build.torrents`): the
falls 0.08 m a side, 345 and 347 in the air a side, 11 to 22 px across at 1280; the sprays 0.05 m, 101 and 107
in the air, 8 to 15 px. That each is one flat square of one tone is the engine's drawer (src/core/standins.ts)
and the look's line for flying water (src/world/flying.ts). In the still they show most where the eye sees under
the arch of the made file's water, beside each wall.
RECKONED, not proven: the tiny pin dots on the made file's water are of the made file (far's); 79 percent of
them lie on pixels the stand-in diagnostic flags in `escape.walker`.
