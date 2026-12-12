# landing.test, round 2: where the differing pixels lie (the deputy's note n4645)

Written 3:10 PM MT, December 12, 2026 (read from the machine). All MEASURED by code (landmask.py beside this paper and a few lines that call it).

The two stills: main 8f77a8ff and the round 2 head 97addb54, landing.test at the rough tier, 1280 by 720 (landing-p1.png and landing-p2.png of this folder). 56,237 of 921,600 pixels differ; 19,210 by more than 8 of 255.

How the groups are made: each mask is drawn from the scene's own shapes (the triangles of the model files, through the view's camera: p 2.575, 0.488, 67.611; lookAt 2.951, -0.291, 62.686; height 39.72 degrees) into an empty array, never onto a picture. A mask is an outline: it does not know what stands before a shape. A pixel is counted once, in the first group of this order that holds it.

| group | pixels differing | of them by more than 8 of 255 | largest step | bounds in pixels (x, y to x, y) |
| --- | --- | --- | --- | --- |
| inside the outline of the boardwalk's hanging vines (main's shape and this build's together, grown 2 px) | 19,059 | 9,213 | 146 | 0, 0 to 1119, 359 |
| on the boardwalk's own planks (round 1's change) | 491 | 48 | 24 | 548, 267 to 635, 290 |
| on the landing's wood (platform, first run, posts, step, boat's wood) | 2,973 | 230 | 114 | 647, 249 to 1279, 717 |
| inside the outline of the vines mirrored in the water's top (y -1.2), grown 2 px | 10,051 | 2,597 | 110 | 0, 226 to 1102, 719 |
| on the bark of the landing's trunks | 13,022 | 4,302 | 147 | 154, 0 to 1279, 671 |
| on the bark of the boardwalk's trunks | 1,004 | 483 | 33 | 28, 187 to 1003, 356 |
| elsewhere (open water, air, light shafts) | 9,637 | 2,337 | 95 | 0, 0 to 1279, 719; 9,547 of them right of x 960 |
| sum | 56,237 | 19,210 | | |

Read plainly: 19,059 pixels lie where the vines themselves stand in the frame; 10,051 where their mirror image stands in the water; 2,973 are on the landing's wood, and 13,022 on the landing's trunks, which is shade or light that the vines throw there, not the vines themselves; 9,637 lie in open water and air, nearly all at the right of the frame where the light shafts are.

Round 1's head against round 2's head (the vines' change alone): 55,388 pixels differ; none of them on the boardwalk's own planks.

UNKNOWN: how much of a group's count is shade and how much is the vines' own thin ends that the outline, grown 2 px, does not reach. The vines hang still in the model file; whether the world moves them at tick 600 was not looked for.
