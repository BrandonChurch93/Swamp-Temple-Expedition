# n4671: the why of the 17 mm

No run and no tree: read from files already written under `/tmp/coarse` (the two takes' inputs
`takes/{main,head}.inputs.json`, the performer's calls `n4563b-{main,head}-calls.txt`, the light files of n4658) and
from code. Main is 1b9ffa497, the cut is c82a2f2f2; the cut's ticks are main's + 199 here.

## The line

The 17 mm is in the performer's own hand, not in the walk: the reach that raises the lantern is 8.7 mm shorter on
the cut, so its time rounds to 57 ticks for main's 58, and with a start 3.8 mm further on and his look turned
1.15 degrees aside it is another curve; 33 ticks into it, where the lantern first counts as held up, the hand is at
the same height and 17.1 mm further on. MEASURED. How the 17.1 mm is shared among the shorter time, the start, the
end and the bow: NOT READ, needs one run of a probe that writes the reach's start, bow and end on both.

## What is measured

- The walk is the same there: feet -0.100, -1.000, -46.000 and the body's heading 0.93 on both (light files).
- The performer's calls, raw (`n4563b-main-calls.txt`, `n4563b-head-calls.txt`):

      32723 reach other ticks=58 lengthM=0.5442 ask={"slow":1.3}
      32922 reach other ticks=57 lengthM=0.5355 ask={"slow":1.3}

  with the same four draws of `perform/reach/other` before each (0.700418, 0.253229, 0.599802, 0.129260).
- The other hand in the take's inputs, in the body's frame, at the reach's start: main 32,723 at -0.2006, 0.8480,
  -0.0018; the cut 32,922 at -0.2005, 0.8480, -0.0056 (3.8 mm further in z). His look there: 23.92 degrees down and
  0.04 aside on main, 23.54 down and 1.19 aside on the cut.
- 33 ticks in (32,756 and 32,955): main -0.2346, 1.1124, -0.1527; the cut -0.2337, 1.1118, -0.1698: 0.6 mm in
  height, 17.1 mm in z. The hand moves 9.6 mm up and 10.7 mm on in that tick on main, 9.0 and 11.4 on the cut.
- The difference in z by the reach's tick, every fourth from 0 to 56, in mm: -3.8, -3.8, -3.8, -4.0, -4.3, -5.0,
  -8.0, -12.9, -16.4, -18.6, -19.5, -19.0, -17.1, -14.1, -10.8. It is a passing difference, the largest of these
  (19.5 mm) at the reach's 40th tick.

## What is read in the code, and derived

- `src/perform/performer.ts` 435 to 450: a reach's time is its length times `reachSecondsPerM` (1.25) times a drawn
  share times the asked slowness, rounded to ticks; its bow is its length times `reachBulge01` (0.24) across the way.
  DERIVED with the draw 0.700418: 0.5442 m gives 57.74 ticks, rounded 58; 0.5355 m gives 56.82, rounded 57. That
  agrees with the calls.
- 487 to 506: the raised place "stands in the frame of his look", so another look gives another end of the reach.
- 764 and 768: the hand follows a bowed curve by `glide` and eases after it.
- Why the start is 3.8 mm further on and the look 1.15 degrees aside when the reach begins: the cut's stroke ends
  at 32,825 with his head and hands elsewhere than main's at 32,626 (look 26.09 degrees down for 7.29; the other
  hand 28 mm aside), MEASURED; what of that is left 97 ticks later, and what else, is NOT READ.

Nothing was run; nothing was changed; nothing removed. `agent/walk-heart-cut` stays at c82a2f2f2.
