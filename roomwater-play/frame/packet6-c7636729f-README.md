# The four dock cases on the candidate c7636729f (the deputy's notes n4144 and n4145), written 09:25 AM MT, Dec 11, 2026

All MEASURED unless marked. One page at a time, real keys and mouse in a frame (`allow-scripts`, 480 by 140), no screenshot, nothing judged by eye.

- Head: c7636729f50b7cee7ba66a73c1c8f55e42f00fb2, detached, tree 8ae0a77d713981eae6b0f8719a5309ac86bf3cc5, 0 changed files (named on line 3 of each raw).
- Build: my own, `npm run build -- --mode working`, once, RC 0, 13 s (`build-working-c7636729f.txt`); 697 files, 356,404,847 bytes; the plain list's sha256 385a0f8dec2c9c3fe8128c76fbb500d52de9ca6f7b3bf459da0b9cab1d70f19e, the deputy's (`working-build-sha256-c7636729f.txt`); lockcheck RC 0 (`packet6-c7636729f-lockcheck.txt`). Each raw's lines 3 to 5 name the head, the build's mode (working) and the switch.
- The proof switch (the address word catchup): OFF in all four, by each raw's own SWITCH line read from the page (line 18; line 17 in w-rest): the query "", info().catchUp most 4, configured 4, lifted false, asked null.
- Free disk: 3,182 MB before the build, 3,181 MB after the four cases; the least read 3,176 MB (read every 5 s from 09:07 AM on, and by hand before that). The floor of 600 MB was never near.
- The runner: `frame6.mjs`, by `packet6-run.sh`; its own progress lines in `packet6-run-log.txt`.

| case | raw | RC | W went down | reached landing.dock | feet there | seconds |
|---|---|---|---|---|---|---|
| w-tick20 | packet6-c7636729f-w-tick20.txt | 0 | tick 20 (asked 20) | tick 628, 604 ticks of W | [3.203, -0.7, 64.352] | 645 |
| w-tick20-mirror | packet6-c7636729f-w-tick20-mirror.txt | 0 | tick 24 (asked 20), yaw 5.05 | tick 629, 601 ticks of W | [2.995, -0.7, 64.33] | 655 |
| w-rest | packet6-c7636729f-w-rest.txt | 0 | tick 614, at the boat's rest | tick 766, 152 ticks of W | [3.389, -0.7, 64.33] | 801 |
| plain | packet6-c7636729f-plain.txt | 0 | before the page was ready (tick 24 walking) | tick 628, 604 ticks of W | [3.203, -0.7, 64.352] | 926 |

Each: console errors 0, page errors 0, failed requests 0, answers of 400 and over 0; one console warning (the silent world: no sound packs); the site asked 402 times, 0 not in it. Each ends at landing.dock with fault null.

Plain, beyond the dock: ArrowLeft turns him; the machete TAKEN by way 1 (a left click, the hand 0.119 m from the grip, reach 0.35); the lantern TAKEN by way 1 (a right click, 0.276 m); the frame passes the wheel to the page; a full circle by ArrowLeft held, 360.0 degrees in 240 ticks; the pointer out of the frame and in again at the same place leaves the yaw unchanged.

## Against 06:54 AM (2ef19f1c0, packet 5)

- w-tick20: W went down at tick 20 this time (33 then: the runner's first read came back later then). The dock at tick 628 (629).
- w-tick20-mirror: W at tick 24 both times; the dock at tick 629 (626).
- w-rest: W at tick 614 (609); the dock at tick 766 (759). The boat came to its rest 5 ticks later by the runner's reading; 152 ticks of W (149).
- plain: the dock at tick 628 (629). Both things taken by way 1 both times.
- Seconds: 645, 655, 801, 926 (647, 649, 795, 897).
- Nothing else differs that I read: the same counts, the same warning, the same 402 askings. Why w-rest stands 5 to 7 ticks later is UNKNOWN to me; I did not look into it.
