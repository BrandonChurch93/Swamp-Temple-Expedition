# The four dock cases on the candidate 609b3e776 (the deputy's notes n4172 and n4173), written 11:59 AM MT, Dec 11, 2026

All MEASURED unless marked. One page at a time, real keys and mouse in a frame (`allow-scripts`, 480 by 140), no screenshot, nothing judged by eye. Nothing was removed; one thing was moved (below).

- Head: 609b3e776dda2c86e8b919e66a4d820374f52740, detached, tree 939e0f2f324f4f5d7aeb3e4de0a26f9ebe82614a (the deputy's), 0 changed files (named on line 3 of each raw).
- Build: my own, `npm run build -- --mode working`, once, RC 0, 6 s (`build-working-609b3e776.txt`); 703 files, 356,465,219 bytes; the plain list's sha256 107c2d69263da62ffd4a5782326461506bebd1775a0414555ca404c28b874efb, the same as the deputy's of n4173 (`working-build-sha256-609b3e776.txt`); lockcheck RC 0: the folder names the commit, dirty false (`packet7-609b3e776-lockcheck.txt`). Each raw's lines 3 to 5 name the head, the build's mode (working) and the switch.
- The proof switch (the address word catchup): OFF in all four, by each raw's own SWITCH line read from the page (line 18; line 17 in w-rest): the query "", info().catchUp most 4, configured 4, lifted false, asked null.
- Free disk: 3,176 MB before the build, 2,835 MB after it; the least read 2,826 MB (593 reads, every 5 s, from 11:08:26 AM to 11:58:07 AM: `packet7-disk-samples.txt`); 2832 MB at 11:59 AM. Memory disk (/dev/shm) free 3,979 MB at every read. The floor of 600 MB was never near.
- Moved, not removed: the older build (of c7636729f) from `dist/` to `out/work/dist-c7636729f` in my checkout, before the build, so that the build's own emptying of its folder took nothing.
- The runner: `frame6.mjs` (unchanged), by `packet7-run.sh`; its own progress lines in `packet7-run-log.txt`.

| case | raw | RC | W went down | reached landing.dock | feet there | seconds |
|---|---|---|---|---|---|---|
| w-tick20 | packet7-609b3e776-w-tick20.txt | 0 | tick 21 (asked 20) | tick 629, 604 ticks of W | [3.204, -0.7, 64.33] | 674 |
| w-tick20-mirror | packet7-609b3e776-w-tick20-mirror.txt | 0 | tick 24 (asked 20), yaw 5.05 | tick 629, 601 ticks of W | [2.995, -0.7, 64.33] | 645 |
| w-rest | packet7-609b3e776-w-rest.txt | 0 | tick 612, at the boat's rest, feet [3.1, -1.1, 67.611] | tick 762, 150 ticks of W | [3.385, -0.7, 64.373] | 760 |
| plain | packet7-609b3e776-plain.txt | 0 | before the page was ready (tick 24 walking) | tick 628, 604 ticks of W | [3.203, -0.7, 64.352] | 906 |

Seconds are each raw's WHEN to its ENDED. Each: console errors 0, page errors 0, failed requests 0, answers of 400 and over 0; one console warning; the site asked 405 times, 0 not in it. Each ends at landing.dock with fault null.

Plain, beyond the dock: ArrowLeft turns him; the machete TAKEN by way 1 (a left click at tick 738, the hand 0.171 m from the grip, reach 0.35); the lantern TAKEN by way 1 (a right click at tick 818, 0.273 m); holds main machete, other lantern; the pointer moved 0 times after the one click; the frame passes the wheel to the page (the main hand moved 0.158 m); a circle by ArrowLeft held, 364.5 degrees in 243 ticks (1.50 a tick), a full circle YES; the pointer out of the frame and in again at the same place leaves the yaw unchanged (248.474 before, out and after).

## Against 09:25 AM (c7636729f, packet 6)

- w-tick20: W went down at tick 21 (20 then: the runner's first read after the click); the dock at tick 629 (628); 604 ticks of W both times.
- w-tick20-mirror: W at tick 24, the dock at tick 629, 601 ticks of W, the same feet: all as then.
- w-rest: W at tick 612 (614); the dock at tick 762 (766); 150 ticks of W (152). The boat rests at the same feet [3.1, -1.1, 67.611]. The tick is the runner's read tick, as said at 9:47 AM.
- plain: the dock at tick 628, 604 ticks of W, the same feet: as then. Both things taken by way 1 both times; the runner laid the view a little differently for the machete (yaw -74.0, head tilted 0.0, the hand 0.171 m from the grip now; yaw -71.0, tilted -18.0, 0.119 m then) and nearly the same for the lantern (0.273 m now, 0.276 m then); both within the reach of 0.35 m; why the machete's view differs I did not look into (UNKNOWN); the circle read 364.5 degrees in 243 ticks (360.0 in 240 then), the same 1.50 degrees a tick.
- The site was asked 405 times (402 then). RECKONED, not looked into: the three joined floors of the flooded room, new in this folder.
- Seconds: 674, 645, 760, 906 (645, 655, 801, 926).
