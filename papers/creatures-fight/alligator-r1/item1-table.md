# The alligator, round 1, item 1: the table n4246 asked for (written 7:39 PM Dec 11 MT)

All MEASURED by code, no frame drawn. Tool: `alligator-view-r1.mjs` beside this file (two additions since a5419382: `--headings`, and one TABLE line a tick). Raw output: `table-n4246.log.txt`, `headings-n4246.log.txt`. Tree: main 13767c9c23b972231e8baeab2f16a6e06af99ab8, the body of today.

Commands, from the repo's root, the flame's place read from the still's own record:

    node out/work/creatures/r1/code/alligator-view-r1.mjs --root . --view alligator.test --ticks 404 --rule eyes --headings --light <drawn.carriedLight.at> --out <folder>
    node out/work/creatures/r1/code/alligator-view-r1.mjs --root . --view alligator.test --ticks 404,384,365,361,350,340,330,320,300,280,260,240,220,200,180 --rule eyes --light <the same> --out <folder>

## Which ticks stand at the same stop

His feet and eyes equal those of tick 479 at every tick from 0 to 479: the view's own state puts him at the stop from its first tick. The animal heads under 90 degrees away from him at ticks 0 to 361 (tick 0: 81.4; least 16.6 near tick 180; 361: 88.9; 362: 90.0). So the first such tick is 0 and the last is 361.

## One line a tick, the look between the eyes

"turn" is how far the look between the eyes turns to his left from the look of tick 479. "near" is the eye on the file's +x side, the one on his side of the animal; "far" is the eye on the -x side. The size counts both edge pixels, so the 5 by 9 of the mail of 7:33 PM reads 7 by 11 here. "clear" counts the skin points over the water that lie in the frame and are cut by nothing.

| tick | heads away | turn | near eye seen, size | mirror off | far eye seen | near eye from the flame | head, eyes, nose in frame | body in frame | over the water clear |
|---|---|---|---|---|---|---|---|---|---|
| 479 | 153.3 | 0.0 | 7/130, 7x11 px | 49.0 | 0/130 | 4.9 m | yes | 14527/14527 | 1076/1076 |
| 404 | 124.2 | 20.0 | 12/130, 20x20 | 33.8 | 0 | 2.8 | yes | 11000 | 1076 |
| 384 | 111.6 | 34.6 | 12/130, 27x20 | 31.1 | 0 | 2.4 | yes | 12130 | 1066 (lantern 6, planks 4) |
| 365 | 93.3 | 52.3 | 12/130, 34x13 | 26.9 | 0 | 2.3 | yes | 12703 | 1017 (planks 57, lantern 2) |
| 361 | 88.9 | 56.4 | 12/130, 35x11 | 26.4 | 0 | 2.3 | yes | 12970 | 1011 (planks 65) |
| 350 | 77.1 | 66.8 | 12/130, 35x11 | 26.4 | 0 | 2.3 | yes | 14276 | 833 (planks 243) |
| 340 | 67.6 | 75.6 | 12/130, 33x12 | 27.8 | 0 | 2.4 | yes | 14495 | 1010 (planks 66) |
| 330 | 59.9 | 83.5 | 12/130, 31x13 | 29.4 | 0 | 2.55 | yes | 14527 | 1051 (planks 25) |
| 320 | 53.9 | 90.5 | 12/130, 29x14 | 28.4 | 0 | 2.7 | yes | 14527 | 1076 |
| 300 | 44.8 | 101.8 | 12/130, 23x13 | 23.2 | 0 | 3.2 | yes | 14527 | 1076 |
| 280 | 36.1 | 109.3 | 12/130, 18x12 | 22.6 | 0 | 3.7 | yes | 14527 | 1076 |
| 260 | 28.6 | 114.7 | 12/130, 14x11 | 25.2 | 0 | 4.4 | yes | 14527 | 1076 |
| 240 | 25.2 | 119.0 | 11/130, 12x10 | 25.6 | 0 | 5.0 | yes | 14527 | 1076 |
| 220 | 23.9 | 122.5 | 11/130, 10x9 | 25.5 | 0 | 5.6 | yes | 14527 | 1076 |
| 200 | 20.7 | 124.9 | 10/130, 8x8 | 29.0 | 0 | 6.3 | yes | 14527 | 1076 |
| 180 | 16.6 | 126.7 | 9/130, 6x7 | 32.7 | 1/130, 1x1 px, mirror 83.0 off | 7.0 | yes | 14527 | 1076 |

## What the table says

1. The far eye shows 0 of 130 at every tick but 180, though 67 to 72 of its points are turned to his eye: its own head hides it, from his height. The near eye never shows more than 12 of 130. Both are the body's doing (the lids' opening and how deep the ball sits), which is item 2, in my files.
2. With today's body no tick shows much of both eyes. The near eye is largest at 361 to 350 (35 px across) and tallest at 404 and 384 (20 px).
3. The mirror of the flame is never nearer than 22.6 degrees to a seen point of the ball: no tick gives a shine by a plain mirror with today's lids.
4. The look turns far: at 320 it stands 90.5 degrees to the left of the look of 479, so the break is out of the frame from about there back.
5. Planks of the break cut the body between ticks 384 and 330, most at 350.

This table is to be run again on the body of item 2, since rows 1 to 3 change with the lids and the ball.
