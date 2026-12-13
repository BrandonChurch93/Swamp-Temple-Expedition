# Void stills

By the lead's ruling of Dec 12, 2026 (mail 68, point 2a) the black stills are void: named here, sent to no
reader, used in no count, not removed. All three were drawn while two draw queues and a third job ran side by
side on the first hands builder's machine. MEASURED 5:38 PM MT (mean of the picture 0 = black).

1. `trial/out/work/hq/preview/boardwalk.test.png` (round 2's build, boardwalk.test, preview): black on both
   tries; the file on the machine is black. VOID.
2. `trial/out/work/hq/preview/crossing.test.png`, first try (round 2's build, crossing.test, preview): black;
   the second try wrote over it and is not black, but it belongs to the same overloaded queue and is used in
   no count either.
3. `Swamp-Temple-Expedition/out/work/hq/b5-hands.test.png` (blade trial b5, hands.test, preview): black; the
   file on the machine is black. VOID. Trial b5 has therefore never been seen.

No PNG of these is on GitHub. From now on every draw on this machine is queued singly: one draw job at a time,
no build or bake beside it, a read of the free room before each.
