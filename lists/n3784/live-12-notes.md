# The whole way on the live clock at a coarse step of 12: notes before the run (walk_builder, Dec 11, 2026)

Stand-in work. Nothing here was judged by eye; no picture was taken or opened.

## What the live page does with a desktop's inputs (MEASURED, headless shell 1255, Chromium 159.0.8154.6)

- Moves of the mouse sent within one picture are heard as one move, at the first one's place among the keys
  (`live-order-probe.txt`). The driver therefore sends one move a picture at the most.
- A notch of the wheel is heard one or two pictures after it was sent (the first one two), before or after
  that picture's keys; several sent together are heard as fewer events (5 notches: 3 events over 2 pictures)
  (`live-wheel-probe-plain.txt`, `live-wheel-probe-first.txt`). The device gives a notch to the hand whose aim
  key went down last, at the time the notch is heard.
- Keys, one move and the buttons keep their order and are heard in the next picture.
- Pace, nothing driven, picture 160 by 90: 5.3 ticks a wall second at 1,280 by 720 CSS px (scale 0.125), 4.8 at
  6,400 by 3,600 (0.025), 3.0 at 12,800 by 7,200 (0.0125) (`live-rate-scales.txt`, pushed before).
- The 60 s trial with the mended driver (`live-trial-60-b.txt`): page 8,000 by 4,500 CSS px at scale 0.02,
  catchup=12 in the address and read back from the page, 20 pictures, 265 ticks, 4.41 ticks a wall second,
  0 page errors, 0 events refused, pointer inside x 3,504 to 5,484, y 1,997 to 2,139; the page stood otherwise
  than node's own step after 1 picture of 20 (feet 0.26 m apart, same state). It ended by its 60 s, in
  landing.boat, so RC 1 as a trial does.

## The page's size: the news on n3832's bounds

The route cannot be driven inside 1,280 by 720 by a mouse that is never lifted: by node at 12 ticks a look the
pointer goes x -2,167 to 2,799 and y -1,116 to 1,532 px from where it began (it varies by run), since the
device turns by the pointer's movement (0.12 deg a px) and a first movement after leaving the page is dropped
(src/capture/desktop.ts). The run is therefore on a page of 8,000 by 4,500 CSS px at a device scale of 0.02
(the same 160 by 90 picture). n3832's keys (arrows, I, K) are not used by this coarse person; he is the mouse
person. A keys-only coarse person inside 1,280 by 720 is not built.

## What changed in the coarse person (agent/walk-live 621164a38)

He reads each hand's reach from the state he sees; adds the notches of his last three looks the hand does not
show yet; takes an older one that never showed as lost and turns it again; turns one notch a look, for one
hand, until it shows; lets the take stand a look (30 in a row at the most) where a hand closes or opens within
the look and his reach is not yet the take's. Old follower: unchanged when `wheelSeen` is not given (the sums
case is green in `live-12-cases-621164a38.txt`).

By node, whole take, 12 ticks a look, the wheel heard late on the device's side (`range-probe.ts.txt`):

| wheel heard | ended in | ticks | looks | take stood (looks) | set-backs | log |
|---|---|---|---|---|---|---|
| at once | escape.away | 47,340 | 3,945 | 140 | 4 (spiked logs, spider) | coarse-wheel-late-0-before.txt |
| 1 look late, before and after his keys by turns | escape.away | 43,092 | 3,591 | 161 | 0 | coarse-wheel-late-1-mixed.txt |
| 2 looks late | escape.away | 48,192 | 4,016 | 188 | 4 (spiked logs, spider) | coarse-wheel-late-2-after.txt |
| 1 or 2 looks late, two in a look heard as one (241 lost) | escape.away | 47,736 | 3,978 | 330 | 2 (spider) | coarse-wheel-late-2-jitter.txt |

## A red line, left red

`src/walk/person-coarse.test.ts`, "at 12 ticks a look he comes to the last state of the take, and no obstacle
stops him": red on 621164a38 (`live-12-cases-621164a38.txt`). He ends in escape.away and nothing stops him;
the line that fails is the last one: he stands once in `gate.backCauseway`, a state the take never stands in,
with no set-back (tick 13,422 to 13,662 of his run, while the take stands in gate.socket with the disc down;
then he is in gate.socket again and takes the disc). Why, as I read it and not measured: the take walks back
toward the disc and stops short of the border, and he, holding a key 12 ticks, goes a step past it. The case
is not changed. On 3bd04a157 (pushed before) it was green; 1954bf745 was not run on it.

## n4021, on main 297548b2a (MEASURED, node, no picture)

- `npm run walk`: RC 1, last line "walk: no list. Run: npm run walk -- --inputs <file> ..." (`n4021-walk-plain.txt`).
  With the performer's list on disk (`--inputs out/work/takes/whole.inputs.json`, written by npm run perform on
  Dec 10): RC 0, ended in `escape.away` after 41,152 ticks, 0 set-backs, 0 refused; last line "walk: report in
  out/work/walk/whole.inputs.report.json; take and areas in out/work/walk/whole.inputs.take.json." 31 s.
- `npm run walk -- --set-backs`: RC 0, 7 lists, 7 PASS, last line "walk: every set-back list ended where it
  should." 26 s.
- `npm run walk -- --escape`: RC 0, 36 lists, 36 PASS: 4 rooms with three walkers each (12), 3 doorways, 21
  places at the round door. 80 s. Vitest on src/walk/escapelists.test.ts, src/scenes/escape/door.test.ts,
  src/scenes/escape/gap.test.ts, src/scenes/gate/gate.test.ts: 4 files, 36 cases, RC 0, 93 s.
- Not found as a walk list: the door rolling as he comes down the log run. The round-door lists begin at the
  end of the corridor's walls. By its title only (the case was not read), src/scenes/gate/gate.test.ts holds
  "rolls the door shut after the walker in the escape: by where he is, to its last gap and never back".
