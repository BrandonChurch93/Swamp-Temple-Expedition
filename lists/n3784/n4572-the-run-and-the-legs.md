# n4572, second part: the +3 of the first run and the three legs

Reading only. Nothing is changed; `agent/walk-heart-cut` stays at c82a2f2f2. Nothing of the heart is drawn.
Main is 1b9ffa497 (take of 41,158 ticks); the head is c82a2f2f2 (take of 41,394 ticks). 60 ticks a second.

## How it was read

Two scratch probes, never committed, each run once on main's tree and once on the head's tree; each wraps the
performer's `tick` in the probe's file alone and changes no file of the tree.

- `zz-scratch-n4572b`: from tick 34,200 on, per tick: the take's seconds, the two slow waves
  (`paceDrift[0]` the wander of the way, `paceDrift[1]` the pace), the step phase, his count of his speed, the
  heading of the way, the feet, the gait, the depth, the state.
- `zz-scratch-n4572c`: ticks 34,370 to 34,800: the body's heading before each tick, the heading of the way, speed,
  gait, depth.

Both takes came out with their known lengths in every run (41,158 and 41,394): MEASURED.

READ in `src/perform/performer.ts`: line 723, the pace
`1 - paceVary01 * (0.5 + 0.25 * sin(step phase) + 0.25 * paceDrift[1](t))`, with `t` the take's seconds (line 570);
line 720 to 721, "He does not set off across the way his body faces: he waits for the turn", the share
`clamp((100 - off) / 60, 0.15, 1)`; line 707, the wander of the way by `paceDrift[0](t)`; lines 698 to 700, water
that rises under him is met at the water's speed.

The slow pace wave is a count of the take's clock. The head comes to each place 236 to 239 ticks later than main,
so it meets another part of that wave at the same place. That is the why of the three legs (MEASURED below).

## The first run: 163 ticks on main, 166 on the head (+3). MEASURED

Main 34,383 to 34,545; head 34,618 to 34,783. The way is 1.0602 m on main and 1.0569 m on the head.

- The state `escape.altar` is entered at 34,276 on main and 34,502 on the head. The first tick with water at his
  feet is 130 ticks after that on both (34,406 and 34,632; depth 0.002 m).
- The run begins 107 ticks after that entry on main and 116 on the head (the +9 of the lifting, sent under n4563).
  So main has 23 ticks of dry floor at the start of the run and the head has 14.
- In the first 72 ticks of the run on both, the body is turned away from the way (172.2 degrees off at the first
  tick on main, 174.7 on the head; 90.9 and 90.3 at leg tick 72), so the share of line 721 stands at its floor of
  0.15 for the 72 leg ticks 0 to 71 on both. The body's heading is read at the start of the next tick.
- At that floor the speed on dry floor rises to 0.374 m/s on main (leg ticks 17 to 21) and to 0.325 on the head
  (leg tick 12); in the water it is 0.101 to 0.102 m/s on both (main leg ticks 36 to 71, the head 22 to 71).
- After leg tick 72 the way made is 0.1997 m on main and 0.1524 m on the head: the head is 47.3 mm behind. From
  there both gain speed alike (leg tick 96: 0.515 and 0.518 m/s).
- After its 163rd tick the head has made 1.0220 m and has 34.9 mm of its way left, which takes 3 ticks at
  0.70 m/s.

The why: the water comes by the clock of `escape.altar`, the run begins 9 ticks later on that clock on the head,
and those ticks fall in the turn, where dry floor gives 0.37 m/s and water 0.10 m/s.
Not split further: the 3.3 mm by which the head's way is shorter.

## The heart leg: 527 on main, 528 on the head (+1). MEASURED

Main 34,546 to 35,072; head 34,784 to 35,311. All wading on both.

- Way 5.9995 m and 6.0008 m (+1.3 mm: +0.12 tick).
- The slow pace wave over the leg: mean -0.0825 on main, +0.0490 on the head; the mean pace is 0.97594 and
  0.97431 (+0.88 tick).
- His speed with the pace taken out is 0.6999 m/s on both (0.00 tick). The step's own wave: +0.0070 and +0.0062.
- After 527 ticks the head has made 5.9895 m, 9.9 mm less than main; its 528th tick makes the rest.
- 0.12 + 0.88 = 1.00.

## The flooded hall: 996 on main, 993 on the head (-3). MEASURED

Main 35,074 to 36,069; head 35,313 to 36,305. Wading 961 ticks on main and 958 on the head, then 35 ticks of
running on both (the running begins at z -29.475 and -29.477, at 1.180 m/s on both; way of it 0.9272 and
0.9276 m). All three ticks are in the wading.

- Way of the wading 10.8514 m and 10.8415 m (-9.9 mm: -0.88 tick).
- The slow pace wave over the wading: mean +0.0487 on main, -0.0957 on the head; the mean pace is 0.97422 and
  0.97601 (-1.76 ticks).
- His speed with the pace taken out is 0.6952 and 0.6956 m/s (-0.43 tick); it enters at 0.667 m/s on main and
  0.675 on the head. Not split further.
- After 958 ticks main has made 10.7950 m and the head 10.8415 m: the head is 46.5 mm ahead and at its end.
- -0.88 - 1.76 - 0.43 = -3.07.

## The log run: 1,410 on main, 1,411 on the head (+1). MEASURED

Main 37,262 to 38,671; head 37,498 to 38,908. Wading 1,295 ticks on main and 1,297 on the head; then walking 115
and 114.

- Way of the wading 12.0790 m and 12.0842 m (+5.2 mm: +0.55 tick).
- The slow pace wave over the wading: mean -0.0372 on main, +0.0528 on the head; the mean pace is 0.97543 and
  0.97429 (+1.51 ticks).
- His speed with the pace taken out is 0.5737 and 0.5738 m/s (-0.07 tick).
- After 1,295 ticks the head has made 12.0698 m, 9.2 mm less than main; it leaves the water 2 ticks later.
- The dry end: 1.3751 m in 115 ticks on main, 1.3670 m in 114 on the head (8.1 mm shorter, 1 tick less). Not
  split further.
- +2 - 1 = +1.

## Two legs that keep their count, for the measure

- The roots, 1,175 ticks on both: way 14.9974 and 14.9998 m; slow wave +0.0387 and +0.0324.
- The forecourt, 154 ticks on both: way 3.9911 and 4.0012 m.

## What is not read

- Why the way of a leg differs by millimetres between the takes. Line 707 lets the way drift by the other slow
  wave of the take's clock; its share of each leg was not measured apart.
- The ticks given for each cause in the three legs are the first-order shares of way, pace and speed; the counts,
  the ways, the means and the places are measured.

## A slip mended

The file `n4572-the-light-touch.md` gives the comment "A shape that meets the body" as `src/walk/state.ts` 937 to
941. It is on line 936.

## Files

Probes: `out/work/scratch/zz-scratch-n4572b.test.ts.txt`, `out/work/scratch/zz-scratch-n4572c.test.ts.txt`.
Their writings: `/tmp/coarse/n4572b-{main,head}-pace.txt`, `/tmp/coarse/n4572c-{main,head}-turn.txt`.
