# The particles' cost number

Engine builder, written 10:45 PM MT, Dec 11. Asked by the lead (n4268, n4310): the cost number first, cap 5 percent of a frame's
seconds, over it the first fallback. Nothing here is built or landed: the numbers came from a scratch patch on
main 1b125ef1c, never committed, kept as red-green/particle-cost/particle-cost-scratch.diff.txt (its hunk marks
are written "(hunk)").

## The number, in one line

MEASURED, preview tier, 1,280 by 720, hall of roots beside a torrent: round patches of 0.15 to 1.2 m cost
+6.5 percent of the frame's seconds at 2,074 in the air, +13.6 at 4,100 and +53 at 16,522; cut out by alpha they
cost the same (+6.2, +12.4, +51); today's 845 small squares cost nothing that can be measured. All three counts
stand over the cap, blended or cut.

## The table

Seconds of the second draw of one frame (the first draw of a frame after a jump carries one-time costs and is
4 to 61 s longer). One browser session a mode; from session to session about 1.5 percent of noise.

| Mode | In the air | Tick 36,972 (hall of roots, rig z -16.19, yaw -281) | Against off | Tick 34,572 (leaving the heart room, rig z -44.59) | Against off |
|---|---|---|---|---|---|
| off (no sources) | 0 | 112.85 s | | 155.72 s | |
| square, today (0.08 and 0.05 m) | 845 / 927 | 111.47 s | -1.2 percent | 153.53 s | -1.4 percent |
| soft (blended, sorted far to near) | 2,074 | 120.19 s | +6.5 percent | NOT RUN | |
| soft | 4,100 | 128.18 s | +13.6 percent | NOT RUN | |
| soft | 16,522 / 17,913 | 173.15 s | +53.4 percent | 162.52 s | +4.4 percent |
| cut (alpha test, no blend, no sort) | 2,074 | 119.86 s | +6.2 percent | NOT RUN | |
| cut | 4,100 | 126.80 s | +12.4 percent | NOT RUN | |
| cut | 16,522 | 170.83 s | +51.4 percent | NOT RUN | |

## What the numbers say

1. The cost follows what the patches cover, not how they are mixed. Cut-out dots are 0.3 to 1.4 percent cheaper
   than blended ones of the same size, which is inside the noise. So the first fallback of the plan (cut-out
   round dots, no blending, no sort) does NOT bring a count under the cap. MEASURED.
2. The cost rises in a straight line with the count: about 3.6 thousandths of a second a patch at the hall
   (7.3 s for 2,074; 15.3 s for 4,100; 60.3 s for 16,522). By that line the cap of 5 percent (5.6 s) stands near
   1,550 patches of this size in the air beside the eyes. STATED from the three measured counts, not measured
   at 1,550.
3. Size is the lever. The scratch patch drew the fall at 0.15 m growing to 0.6 m and the spray at 0.3 m growing
   to 1.2 m, as the wants ask. Today's squares are 0.08 and 0.05 m, and 845 of them cost nothing measurable.
   A patch of 0.6 m covers about 56 times what a square of 0.08 m covers. What a small round patch costs
   (say 0.08 to 0.2 m at 2,048 and 4,096) is NOT RUN: it is the next number to take if round particles are
   built behind a key.
4. Where the torrents are far or out of sight the cost is small even at the greatest count: +4.4 percent at
   tick 34,572 with 17,913 in the air.
5. The same frame drawn twice in one session gave the same bytes in every mode (the sha column of the raw
   rows). Across sessions and machines: NOT RUN.

## How it was measured

- Tree: out/work/wt-play at main 1b125ef1c with the scratch patch; npm run build; the built site served at a
  local address; a window of 1,280 by 720; drawn by SwiftShader, in software.
- Take: the whole walk (out/work/takes/whole.take.json, 41,152 ticks); the page fetches it itself. The escape
  spans ticks 34,272 to 41,152; the walker is in the hall of roots in ticks 36,072 to 38,472.
- Switch of the scratch patch: ?ptest=<off|square|soft|cut>:<count in the air>:<times>. The frame is drawn twice
  and the second draw is the number.
- Script: red-green/particle-cost/ptest-measure.mjs. Raw rows: prev-pick2.jsonl (square), prev-ab.jsonl (off,
  soft 16,384), prev-b.jsonl (soft 2,048 and 4,096; cut at the three counts), beside it.

## What was not run

- The film tier at 3,840 by 2,160: NOT RUN. STATED: about nine times the pixels of this measure, so over
  17 minutes a frame at the hall; a film render is stopped by the lead in any case. The percent should hold or
  grow there, since the patches cover the same share of a larger picture. That is a guess until measured.
- The film tier's own settings at 1,280 by 720: NOT RUN.
- Streaks (the long kind of the plan): NOT RUN.

## A finding on memory

The first try handed the take to the page through node and drove the machine out of memory (76 MB of 7,957
left, no swap). I stopped my own job. Since then the page fetches the take and the script stops itself under
300 MB free; 1.0 to 2.7 GB stayed free through every run above (the leastMb column).

## Added 6:12 AM MT, Dec 12: the second measure, on today's torrents (n4327 points 1 and 4)

Asked by the deputy's note n4327: on one view, the largest set under 5 percent, once with the count held at what
the escape's torrents put in the air today and the size cut, once with the size held and the count cut; and what
a soft round spot of the squares' size costs.

MEASURED on a scratch build of main fb5b11846 with a scratch patch (never committed; kept on the machine as
out/work/scratch/particle-cost-scratch-2.diff, not put up here), preview tier, 1,280 by 720, the whole take, tick 36,972
drawn twice, the second draw read. Rig [0.02, 0, -15.4], yaw -345: NOT the view of the table above (the old take
replays to another place on today's main), so these rows compare with each other only. One browser session a
mode. Both draws of a mode gave the same bytes in every mode. Least memory free 3,732 MB.

| Mode | In the air | Size | Second draw | Against off |
|---|---|---|---|---|
| off (no sources) | 0 | | 131.786 s | |
| square, today | 1,795 | 0.011 to 0.015 m | 132.121 s | +0.25 percent |
| soft round, today's sizes | 1,795 | 0.011 to 0.015 m | 131.719 s | -0.05 percent |
| soft round, the wants' sizes times 0.85 | 1,795 | fall 0.1275 to 0.51 m, spray 0.255 to 1.02 m | 153.272 s | +16.30 percent |
| soft round, the wants' sizes | 1,338 | fall 0.15 to 0.6 m, spray 0.3 to 1.2 m | 154.385 s | +17.15 percent |
| soft round, SIZE CUT to 0.45 of the wants | 1,795 | fall 0.0675 to 0.27 m, spray 0.135 to 0.54 m | 137.686 s | +4.48 percent |
| soft round, COUNT CUT, the wants' sizes | 347 | fall 0.15 to 0.6 m, spray 0.3 to 1.2 m | 137.433 s | +4.28 percent |

THE TWO LINES ASKED (point 1):
- Count held at today's 1,795 in the air: the size cut to 0.45 of the wants costs +4.48 percent.
- Size held at the wants: the count cut to 347 in the air costs +4.28 percent.

Both stand under the cap by about half a point, and from session to session the reading moves by about 1.5
percent (the table above). So neither is safely under: a set meant to hold the cap wants more room. RECKONED,
not measured, by a straight line through these rows (the cost goes with the count, and with the square of the
size): about 0.4 of the wants at today's count, or about 280 in the air at the wants' sizes, would stand near
+3.5 percent.

THE LINE ASKED (point 4): a soft round spot of the size the squares have now (0.011 to 0.015 m), 1,795 in the
air, costs nothing that can be measured: -0.05 percent against off, where today's squares read +0.25, both
inside the noise. That is the simplest thing and comes first.

WHAT A SOFT EDGE TAKES IN THE DRAW (a finding of the build, not a measure): in the world the particles wear the
look's material (src/world/flying.ts, the look's label), so a soft edge needs lines of the look's there (blend
on, no depth write, a round sheet for the alpha). Inside the engine's label a ROUND patch by shape alone can be
built: eight sides instead of four, the same size across, no blend and no sort, behind a key that is off.

TESTS THAT HOLD THE SQUARE TODAY (named for the lead, none edited): tests/core/standins.test.ts line 730 ("lays
each particle as a square of its size"); tests/world/flying-water.test.ts lines 42 to 51, 116 and 131 to 149.

Raw: red-green/particles/today-fb5b11846.jsonl.txt, ptest2-build-fb5b11846.txt, ptest2-measure-fb5b11846.txt.
NOT RUN: any other view, tier or size; the key's build; the probe with the key on.
