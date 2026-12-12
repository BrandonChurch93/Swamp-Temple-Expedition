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

## Added 7:01 AM MT, Dec 12: the round patch, built behind a key that is off (n4327 point 2)

Branch agent/core-particles-key, head c1719789204184dc4eb922fc936eb3751a5af132 (pushed), one commit on main
71d40e9cc. Files: src/core/draw.ts, src/core/standins.ts; tests by additions only: tests/core/particles-round.test.ts
(new, 7 cases), tests/QUICK-SET.txt (one line for it). No standing test edited.

THE KEY: PARTICLES_ROUND in src/core/draw.ts, false. It is not turned on by this hand-in.
- Off: the drawer lays each particle as the square of two triangles, as before.
- On: a flat patch of eight sides, as wide and as high as the square (particleRoundTriangles): six triangles a
  particle where the square has two; no blend, no sheet, no sort, the look's material untouched. Its area is 0.83
  of the square's.
- It adds, takes away and multiplies only, as the square does: the same numbers give the same bytes, so the
  film's frames stay the same from run to run (held by a case: the same bytes for the same numbers; the same tick
  alone or after another tick).

WHAT THE TESTS PROVE:
1. "is off": the key is false.
2. "off, the drawer lays what it laid before the key was there": the corners the drawer of main 71d40e9cc laid
   for the test's torrent at tick 400 were read BEFORE the key was built, through the drawer's kept mesh (MEASURED:
   180 particles, 1,080 corners; sha256 38328d1f1f9668feea3af3429e7bddb5502cb38791442c41ee1fa918018fa180 with eyes
   not turned, fc1a9ba56f1e50195fa4c396fc122e8da2ad1c0a7432fb598e648899bfe4a475 turned a quarter; raw
   red-green/particles/particles-key-bytes-main-71d40e9cc.txt). The case holds those two sums on the built code.
3. "fails on a broken copy": a drawer handed the key on lays three times the corners and other bytes.
4. RED ONCE with the key forced on (the constant set to true in the working tree, never committed): cases 1 and 2
   fail, lines 77 and 84; raw red-green/particles/particles-key-red-forced-on.txt. In that same run the standing
   files tests/core/standins.test.ts, tests/world/flying-water.test.ts, src/core/particles.test.ts and
   src/core/draw.test.ts stay green: they hold the square of the function particleTriangles, which stays as it
   is, and not what the drawer lays. So turning the key on edits no standing test; it changes cases 1 and 2 of the
   new file, by the lead's word.
5. The patch's shape: eight corners on one circle, eight sides of one length, as wide and as high as the square,
   every triangle facing the eyes, the whole 0.83 of the square, turning with the eyes, never over the room handed.

ON THE HEAD (MEASURED):
- The new file with the four standing files: rc 0, 5 files, 79 passed (particles-key-green-c17197892.txt).
- src/walk/person-coarse.test.ts alone: rc 0, 5 passed; line 99 as pinned: 41,158 ticks, inputs
  b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42, calls
  f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f, stood
  13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f (particles-key-person-coarse-c17197892.txt).
- The quick list whole: rc 0, 330 files, 3,255 passed, 1 expected fail, 2 skipped (particles-key-quick-c17197892.txt).

NOT RUN: the probe with the key on (point 3). It needs a build, and a build on this head packs the spider's two
new models into the store on the work disk (about 8 MB by the store's own ratio), which would take the disk under
its floor of 500 MB: asked of the deputy first. NOT RUN: the slow files, the page file, any draw of a page.

FOR THE LOOK, not touched here: the head of src/world/flying.ts says the drawer fills "a square for every
particle"; with the key on that word is a round patch. A SOFT edge is still the look's (blend on, no depth write,
a round sheet for the alpha in that file's material); at today's size it cost nothing measurable (above).

## The key on main 1b9ffa497 (written 8:50 AM MT, Dec 12)

MEASURED. agent/core-particles-key, head ee0e71b6dd70301e0700fd3953350d12092d00b9: main
1b9ffa497ae222e081f311b3d978131ecf45120b merged (no rebase) on c17197892; nothing else changed; the key is off
(src/core/draw.ts line 345). Against main four files differ: src/core/draw.ts, src/core/standins.ts,
tests/core/particles-round.test.ts, tests/QUICK-SET.txt.

- tsc: rc 0.
- tests/core/particles-round.test.ts: rc 0, 7 passed.
- src/walk/person-coarse.test.ts alone: rc 0, 5 passed; pins untouched (41,158 ticks, the three sums of lines 37 to 40).
- The quick list whole: rc 0, 333 files, 3,282 passed, 1 expected fail, 2 skipped.

NOT RUN on this head: the slow files, the page file, the probe with the key on.
Logs: red-green/particles/particles-key-*-merge.txt.

## The probe with the key on (probe 17; written 8:59 AM MT, Dec 12)

MEASURED. On agent/core-particles-key ee0e71b6d, PARTICLES_ROUND set true in the working tree only, a working build
(rc 0), then the band probe in probe 12's state: every file in but boardwalk/canopy.glb, then 450 frames with no
input, one device pixel a CSS pixel, the canvas 1,280 by 835, drawn by ANGLE (Mesa, llvmpipe (LLVM 21.1.8 256 bits),
OpenGL 4.5). RC 0, 407.6 seconds, 32 readings, 453 frames. The constant was set back at once (the tree clean again
at ee0e71b6d) and the working build made again with the key off, so no build with the key on lies in dist.

| | key on, probe 17 (ee0e71b6d, ratio 1) | today's, probe 16 (main fb5b11846, key off, ratio 2) |
|---|---|---|
| pale runs in the first two readings | rows 0 to 460 and 462 to 465, twice | rows 0 to 865; then 0 to 239, 303 to 350, 611 to 801 (of 1,550) |
| readings after them with any pale run | 0 of 30 | 0 of 30 |
| readings with a pale run low in the window | 0 of 32 | 0 of 32 |
| rows 694 to 746 (the same rows of the window), mean of 255 | 51 to 52 | 51 |
| the same, least | 17 to 18 | 16 |
| the same, most | 112 to 127 | 225 |
| solid, white or flat bright runs after the first two | none | none |
| the loading line | stands in all 32 | stands in all 32 |
| the world's tick | 0 in all 32 | 0 in all 32 |

What it shows: with the key on, rows 694 to 746 are pale in no reading, as today's.

What it does not show, said plainly: in this state the loading line stands and the world's tick stays 0 in every
reading, on today's heads (since the cover of batch 136 and the landing's mend the walker no longer travels under the
line). A world that has not ticked has, as far as I know, no particle in the air (UNKNOWN, not counted in the page),
so this probe says little about the particles themselves: it shows that the key does not bring the band back, not what
the particles cost or look like. The two columns also differ in the head and the ratio, not in the key alone: no
reading with the key off was taken on ee0e71b6d (the rule of n4348: no more probes on builds save one that changes
what none has changed). A twin with the key off on the same build would take 7 minutes; a probe with the world in
and running would show the particles. Both wait on a word.

Lines: red-green/band/probe17.txt. Builds: red-green/particles/particles-key-on-build-ee0e71b6d.txt and
particles-key-off-build-ee0e71b6d.txt.

## The twin with the key off, and the whole world in with the key off and on (probes 18, 19, 20; written 9:25 AM MT, Dec 12)

All three on agent/core-particles-key ee0e71b6dd70301e0700fd3953350d12092d00b9, the plain address, one device pixel
a CSS pixel, the canvas 1,280 by 835, drawn by ANGLE (Mesa, llvmpipe (LLVM 21.1.8 256 bits), OpenGL 4.5), each RC 0.
The branch stayed at ee0e71b6d: the key was on in the working tree only for probe 20, never committed, set back at
once after the probe (line 345 of src/core/draw.ts read false again, the tree clean), and the working build made
again with the key off (rc 0), so no build with the key on lies in dist.

### (a) Probe 18: probe 17's twin with the key off

MEASURED, 9:03 to 9:10 AM MT. The same build steps, the same state (every file in but boardwalk/canopy.glb, then 450
frames with no input), the same ratio: the two columns differ in the key alone.

| | key on, probe 17 | key off, probe 18 |
|---|---|---|
| pale runs in the first two readings | rows 0 to 460 and 462 to 465, twice | rows 0 to 460 and 462 to 465, twice |
| readings after them with any pale run | 0 of 30 | 0 of 30 |
| readings with a pale run low in the window | 0 of 32 | 0 of 32 |
| rows 694 to 746, mean of 255, over the 30 | 51 to 52 | 51 |
| the same, least | 17 to 18 | 17 to 19 |
| the same, most | 112 to 127 | 112 to 127 |
| solid, white or flat bright runs after the first two | none | none |
| the loading line | stands in all 32 | stands in all 32 |
| the world's tick | 0 in all 32 | 0 in all 32 |
| frames, seconds | 453, 407.6 | 453, 432.3 |

What it shows: in this state the key changes nothing that the probe reads, within one or two of 255. It says no
more of the particles than probe 17 did: the world does not tick here.

### (b) Probes 19 and 20: the whole world in and running, the key off and the key on

MEASURED, 9:11 to 9:17 (key off) and 9:18 to 9:24 AM MT (key on). Steps: every file let in (let:rest), frames until
the world came, then 150 frames with no input in ten readings. The world came in both (375 files asked, 375 back),
the loading line went, the tick ran from 0 to 592 (key off) and 596 (key on): the run with the key on took one frame
more to come, so its readings stand four ticks later than the other's.

The particles in the air were counted by the page's own code after each reading (window.showcase.info().scene:
particlesInTheAir, the sum of what the drawer draws of every source in the picture, and particleParts, the parts
that stand in the picture as sources). The switch is BAND_AIR=1 of red-green/band/band-inputs.mjs; without it the
script runs as before.

| reading | tick, off / on | rows 694 to 746 mean, least, most: key off | key on | pale runs, off / on | particles in the air, off / on | sources in the picture, off / on |
|---|---|---|---|---|---|---|
| 3 (came) | 0 / 0 | 39, 17, 95 | 39, 17, 95 | none / none | 0 / 0 | 0 / 0 |
| 4 | 0 / 0 | 40, 17, 95 | 39, 17, 95 | none / none | 0 / 0 | 0 / 0 |
| 5 | 52 / 56 | 39, 17, 105 | 39, 17, 105 | none / none | 0 / 0 | 0 / 0 |
| 6 | 112 / 116 | 41, 19, 129 | 41, 19, 127 | none / none | 0 / 0 | 0 / 0 |
| 7 | 172 / 176 | 41, 19, 183 | 41, 19, 186 | none / none | 0 / 0 | 0 / 0 |
| 8 | 232 / 236 | 41, 21, 141 | 40, 22, 140 | none / none | 0 / 0 | 0 / 0 |
| 9 | 292 / 296 | 42, 16, 151 | 42, 16, 150 | none / none | 0 / 0 | 0 / 0 |
| 10 | 352 / 356 | 43, 20, 148 | 43, 20, 153 | none / none | 0 / 0 | 0 / 0 |
| 11 | 412 / 416 | 42, 22, 253 | 43, 22, 254 | none / none | 0 / 0 | 0 / 0 |
| 12 | 472 / 476 | 51, 20, 254 | 52, 20, 254 | none / none | 0 / 0 | 0 / 0 |
| 13 | 532 / 536 | 57, 21, 253 | 57, 21, 252 | none / none | 0 / 0 | 0 / 0 |
| 14 | 592 / 596 | 57, 19, 251 | 58, 20, 251 | none / none | 0 / 0 | 0 / 0 |

Readings 1 and 2 are before the world came (the first frame and the frame after the files were let in): pale runs
stand in both columns, as in every probe before; 0 particles, 0 sources. No solid, white or flat bright run in any
reading after them, in either column. 161 frames in 358.1 seconds (key off), 162 in 357.4 (key on).

What it shows: with the whole world in and running, rows 694 to 746 are pale in no reading with the key on, and
their numbers follow the key off's within 1 in the mean and the least and within 5 in the most, four ticks apart.

What it does not show, said plainly: **no particle was in the air in any reading, with either key: 0 of 28.** No
source of particles stands in the picture at the landing at all. STATED from the code, not probed: the only code
outside the tests that makes a source of particles is src/scenes/escape/torrents.ts (the escape's falls and
sprays), so the key can change what is drawn only where the escape's hall is in the picture. For the landing this
settles the question (the key has nothing to draw there); of what the round particle looks like or costs in the
page it says nothing. The one reading that would is the same pair started in the escape (the address with
preset=escape, where the sources stand): NOT RUN, it waits on a word.

Lines: red-green/band/probe18.txt, probe19.txt, probe20.txt and probe19-20-side-by-side.txt. Builds:
red-green/particles/particles-key-on-build2-ee0e71b6d.txt and particles-key-off-build2-ee0e71b6d.txt.

## The pair started in the escape (probes 21 and 22; written 9:45 AM MT, Dec 12; the deputy's note n4575)

MEASURED, each RC 0, once each: 9:28 to 9:36 AM MT (key off) and 9:37 to 9:43 AM MT (key on). On
agent/core-particles-key ee0e71b6dd70301e0700fd3953350d12092d00b9, the address with preset=escape, every file let
in, frames until the world came, then frames until the world's tick was 60, 120 and so on to 600, each read at
that tick (the new step till:<tick> of red-green/band/band-inputs.mjs), so the two columns read at the same ticks.
One device pixel a CSS pixel, the canvas 1,280 by 835, drawn by ANGLE (Mesa, llvmpipe (LLVM 21.1.8 256 bits),
OpenGL 4.5). The key was on in the working tree only, never committed, set back at once after probe 22 (line 345
read false again, the tree clean), and the working build made again with the key off (rc 0). The branch stayed at
ee0e71b6d. Reading only: nothing of the torrents, the roof light, the shaft or the mist was touched.

| reading | tick, off / on | particles in the air, off / on | rows 694 to 746 mean, least, most: key off | key on | seconds a frame since the reading before, off / on |
|---|---|---|---|---|---|
| 3 (came) | 0 / 0 | 8 / 8 | 28, 2, 95 | 28, 2, 95 | 15.34 / 2.43 |
| 4 | 0 / 0 | 8 / 8 | 29, 2, 94 | 29, 2, 94 | 2.50 / 2.30 |
| 5 | 60 / 60 | 1,943 / 1,943 | 28, 2, 94 | 28, 2, 94 | 2.38 / 2.22 |
| 6 | 120 / 120 | 1,939 / 1,939 | 28, 2, 94 | 28, 2, 94 | 2.27 / 2.25 |
| 7 | 180 / 180 | 1,945 / 1,945 | 33, 2, 96 | 33, 2, 96 | 2.28 / 2.29 |
| 8 | 240 / 240 | 1,947 / 1,947 | 36, 2, 93 | 36, 2, 93 | 2.51 / 2.26 |
| 9 | 300 / 300 | 1,941 / 1,941 | 45, 2, 118 | 45, 2, 118 | 2.35 / 2.27 |
| 10 | 360 / 360 | 1,949 / 1,949 | 62, 2, 123 | 62, 2, 123 | 2.35 / 2.33 |
| 11 | 420 / 420 | 1,942 / 1,942 | 81, 3, 125 | 81, 3, 125 | 2.42 / 2.31 |
| 12 | 480 / 480 | 1,945 / 1,945 | 91, 4, 125 | 91, 4, 125 | 2.31 / 2.33 |
| 13 | 540 / 540 | 1,954 / 1,954 | 97, 2, 125 | 97, 2, 125 | 2.46 / 2.31 |
| 14 | 600 / 600 | 1,957 / 1,957 | 104, 18, 128 | 104, 18, 128 | 2.37 / 2.29 |

Readings 1 and 2 are before the world came: 8 particles in the air in both, rows 694 to 746 at 28, 26, 38 in both.
No pale, solid, white or flat bright run in any of the 28 readings. One part holds the sources in every reading:
escape.torrents-through-the-side-walls-of-the-hall. 164 frames each; 489.7 seconds with the key off, 371.5 with
the key on; the difference lies in the eight frames while the files came (15.34 seconds a frame against 2.43;
cause UNKNOWN, the first run of the two came first to these files).

The seconds a frame are the script's own clock around each frame, with its pause of a quarter second and the
software drawer of this machine: a coarse reading, good for one column against the other, not for a frame's cost
in a visitor's browser. Over readings 5 to 14 the key on is at 2.22 to 2.33, the key off at 2.27 to 2.51: no cost
of the key shows in it. The measured cost of the round patch stands where it stood, in the section of 7:01 AM MT.

### The stills

Five stills a run were written (ticks 120, 240, 360, 480, 600), the canvas as it stood, pixel for pixel, nothing
drawn on them; they stay in out/work/band. One pair is on this branch, tick 120, 1,939 particles in the air in each:

- red-green/band/stills/escape-tick120-key-off.png, 1,280 by 835, 1,718,934 bytes
- red-green/band/stills/escape-tick120-key-on.png, 1,280 by 835, 1,719,307 bytes

Compared by code, pixel for pixel (red-green/band/stills/compare.txt, made by out/work/scratch/stills-compare.py):

| tick | pixels that differ at all, of 1,068,800 | by more than 8 of 255 | greatest difference |
|---|---|---|---|
| 120 | 5,529 | 0 | 3 |
| 240 | 330 | 0 | 5 |
| 360 | 70 | 0 | 7 |
| 480 | 42 | 0 | 2 |
| 600 | 32 | 0 | 2 |

What it shows: with 1,939 to 1,957 particles in the air, the key changes no number of rows 694 to 746 at any of
the ten ticks, brings no pale run, and changes no pixel of the five stills by more than 7 of 255.

What it does not show, said plainly: what a round particle looks like near by. Where preset=escape sets the walker
(the page's state: x -0.1, y -1.0, z -45.9) the lips the water leaves stand some 27 metres off (config/showcase.json,
units.escape.build.torrents.lips: z -19.05 to -17.546, x -2.7 and 2.7), and a particle is 0.011 to 0.013 metres
across: under a pixel of this window at that distance (STATED, by arithmetic; whether the lips lie in the view from
there was not measured). I looked at the tick 120 pair side by side, unmarked: I see no falling water in either and
no difference between them. That is a builder's look, not a score.

Lines: red-green/band/probe21.txt, probe22.txt and probe21-22-side-by-side.txt. Builds:
red-green/particles/particles-key-on-build3-ee0e71b6d.txt and particles-key-off-build3-ee0e71b6d.txt.
