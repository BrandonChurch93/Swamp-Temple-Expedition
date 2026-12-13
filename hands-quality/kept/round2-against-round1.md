# Round 2 (824a2bb9) against round 1's head (460b8647), per judged view: as far as the queues got

Not a hand-in. Each side from its own build; same view, tick and seed; 1280x720. MEASURED Dec 12, 2026,
5:28 to 5:31 PM MT. The queue was stopped on the deputy's word after its sixth rough still; seven views are
not drawn from round 1's build (heart, sideroom, escape, flooded, logrun, roots, spider): UNKNOWN from the
build, and by files expected 0 on the lantern-free views (main against round 2 read 0 there).

A check on the stills drawn while the machine was overloaded: round 1's build drew landing, boardwalk and
crossing at rough again, and each is equal, pixel for pixel, to the still of the same build drawn hours
earlier (0 differing). Two stills of the other queue came black and are named in queues/black-stills.txt.

| view | tier | px differing | where (x, y), px, greatest step of 255, px over 16 |
|---|---|---|---|
| landing.test (tick 600) | preview | 2,463 | lantern x 837-877 y 298-416: 2,254, 203, 630. Machete in the post: x 930-943 y 119-166: 199, 9, 0; x 938 y 234-243: 10, 2, 0 |
| landing.test | rough | 2,430 | lantern x 837-876 y 298-416: 2,205, 211, 628. Machete: x 930-943 y 119-167: 213, 16, 0; x 938 y 231-242: 12, 6, 0 |
| alligator.test (tick 479) | preview | 33,676 | lantern x 0-407 y 477-719: 26,278, 159, 2,592. Machete's grip x 1059-1247 y 494-719: 7,200, 99, 563. Blade's back edge: x 878-915 y 156-206: 118, 65, 62; x 945-958 y 253-272: 38, 8, 0; x 924-937 y 341-361: 42, 9, 0 |
| alligator.test | rough | 32,936 | lantern x 0-404 y 478-719: 25,849, 170, 3,073. Grip x 1059-1246 y 495-718: 6,943, 130, 776. Blade's back edge: 85 + 10 + 19 + 30 = 144, greatest 71, 49 over 16 |
| boardwalk.test | rough | 0 | |
| crossing.test | rough | 0 | |
| causeway.test | rough | 0 | |
| gate.test | rough | 0 | |

What moves the machete's pixels (measured on the files of the two commits): the copper and the brass are sheets
the lantern and the machete share; round 2 changed the lantern's copper wire and took its wick off brass, and the
bake laid both shared sheets out anew, so the machete's copper wraps and brass rivets are drawn from other
texels (copper 197,285 of 262,144 texels differ; brass 45,681 of 65,536). The grip's pixels lie on the two wraps
and the rivets. The steel's, the wood's and the leather's points and places are identical; 1,859 of 1,048,576
steel texels differ, 67 of them on the steel's own faces, the rest in the ground beside them: the thin line on
the blade's back edge. Why that ground changed is not proven here.
