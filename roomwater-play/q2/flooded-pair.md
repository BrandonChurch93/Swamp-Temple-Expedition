# Room waters, Dec 11: batch 140 and the flooded room (the lead's words in the deputy's note n4292)

Words: MEASURED (by code, here), RECKONED. The builder scores nothing.

## Which it is, in one line

MEASURED: the judged still of the flooded room (`flooded.test`: preset `flooded`, tick 0) holds no rising water
at all (the escape has not begun), the room's water stands at its own line, y -1.2, and `risenOf`
(src/world/pool.ts) answers false: batch 140 should not show there, and its bytes are the same before and after.
No fault row.

## Where it shows

MEASURED on the whole take I hold (out/work/takes/whole.take.json, preset `start`, seed 1936, 41,152 ticks,
20,577 frames, two ticks a frame; take id 3edf5792…f24a77 in the stills' records): the walker's eyes are in the
flooded room (area 7) on the way out from take tick 35,019 to 36,063 (frames 17,510 to 18,031). The rising
water stands at y -0.7855 there, 0.41 m over the room's own line, is the room's one sheet (the room's own
water and the side passage's are under it and out of the list) and `risenOf` answers true the whole time.

## The pair

Frame 17,700 of that take (take tick 35,400; the walker wading in the middle of the room, eyes at 1.22, -0.54,
-35.82, 0.25 m over the water, looking to the way out), 1280 by 720, preview tier, each from a clean tree at
its head (`drawnBy.changed` false), by
`npm run still -- --scene world --take <the take's own object> --frame 17700 --tier preview --width 1280 --height 720`.

| | head | file (escape-record/out/work/q2/flooded/) | sha256 |
|---|---|---|---|
| before | main 1b125ef1ca804380a289b3843fae7ceb5c48f118 (batch 139) | flooded-escape-frame-17700-before-1b125ef1c.png | f0d1f361053c83f121e421ab051ee88820b28884effd837efe89445226d07793 |
| after | main 7c345c1e0c5dcced1af65af9285d90d2fee821e9 (batch 140) | flooded-escape-frame-17700-after-7c345c1e0.png | fc678392a7a64c224530bc98da027ce94649a0ae85700dbdea5c21b0502543ff |

MEASURED: 478,466 of 921,600 pixels differ, all in rows 274 to 719 (the water); the mean colour of the lower
two fifths goes from 47, 31, 13 to 98, 72, 39. What changed to my eye, no score: before, a dark still sheet that
mirrors the walls and shows the wall under it; after, a brown sheet with pale streaks along the run, the wall
under it lost. Both records say STAND-IN in part: 1 stand-in piece of 1 part (a made file that carries the
flag), 323 built models, 12 built sheets.

Counted before the draw: two builds in place (about 4 MB of chunks each), two stills with records (about
1.5 MB each), the take's own object written once beside them (20 MB); 3,185 MB free at the start.
The world chunks the two builds left in dist/assets are moved, not removed, under out/work/q1/stale-chunks/.
