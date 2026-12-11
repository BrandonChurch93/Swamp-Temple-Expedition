# The person by keys: first measures (walk_builder, Dec 10, 7:27 PM MT)

State: a first cut, by node only, not handed in. The four keys are a STAND-IN in src/walk/person.ts (engine's are on
agent/core-turn-alone c18d8b366, not on main); the stand-in's sums are engine's stated ones (n3831).

## What he does
- ArrowLeft / ArrowRight turn, KeyI / KeyK tilt, 1.5 degrees in each tick a key is down (config: walk.turn.smoothDegreesPerSecond 90 over clock.tickHz 60).
- The mouse moves only with E or Q held. The pointer begins in the middle of a page of 1,280 by 720 and a move that
  would carry it out is cut short at the edge (and counted). He never presses R.
- Nothing in the walk reads where the head looks (by reading: no system reads the head's turn), so the view is free:
  he turns and tilts it to carry the hands, so that the two aims together stay on the page.

## MEASURED by node, whole take (41,152 ticks, sha256 0d3af1308ac2...), main 16818412d + the uncommitted follower
| share of half the page the aims may take before the view turns | states by his own inputs | set beside the take | his set-backs the take had not | ended in |
|---|---|---|---|---|
| 0.7 (first run, view turned by eighths while walking) | 58 of 59 | 3 | 2 | escape.away |
| 0 | 56 of 59 | 5 | 3 | escape.away |
| 0.3 | 58 of 59 | 2 | 1 (spider) | escape.away |
| 0.5 | 59 of 59 | 2 | 1 (spider, tick 21,036) | escape.away |
| 0.7 across, 0.3 down | 58 of 59 | 2 | 1 (spider) | escape.away |

No run yet without a set-beside: so this is NOT yet the proof that a person finishes.

## Where it goes wrong (MEASURED, probes keys-probe.ts and swing-probe.ts)
1. The last hit on the spider (take's ticks 23,530 to 23,548). The take winds the blade back to 136 degrees right of
   where it looks and swings it to 39 degrees left in about 15 ticks. A desktop hand stops at 85 degrees from the
   view. With the other hand's aim the pointer has to travel about 1,150 px across in that swing: it fits a page of
   1,280 only if the pointer stands near the right edge before the swing. Without foresight the view is turned the
   wrong way, the move is cut at the edge, the hand is slow and the hit does not land. Mend under way: he looks ahead
   in the take (a person who knows the route) and places the view for the swing to come.
2. Tick 20,880 on: a key turns the view 1.5 degrees in a tick and both hands go with it; the mouse can set only one
   hand right in a tick (E or Q), so the other jumps 1.5 degrees and back. At 0.9 m that is 1.41 m/s; with the hand's
   own motion it passes the cut's 1.5 m/s (units.*.build.cut.swingMps), the blade "swings" and cuts the webs before
   the take does; the spider then comes early and sets him back. Mend under way: in a tick a view key acts, the mouse
   goes to the blade's hand (main).

Neither is yet shown to be a step that cannot be done inside 1,280 by 720.

## The slower person on main 16818412d (near's mercy, creatures' mends): MEASURED
| pace | set back by the logs | then | ended |
|---|---|---|---|
| 0.5 everywhere | 2 | spider 31 times, 30 in a row | roots.cutWebs, RC 1 |
| 0.5 where the take stands | 1 | spider 31, 30 in a row | roots.cutWebs, RC 1 |
| 0.25 everywhere | 2 | spider 30 in a row | roots.cutWebs, RC 1 |
| 0.25 where the take stands | 2 | spider 31, 30 in a row | roots.cutWebs, RC 1 |
The logs no longer stop him (before the mercy: 30 of 30). The spider still does, at every pace below the take's.

## Page run 3
main 2ca14f095's build: 41,152 of 41,152 ticks, no tick differing, escape.away, RC 0, 817.0 s (page-whole-2ca14f095.txt).
