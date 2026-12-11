# Note n3806: can a slow person still get out of the escape

By node only, on main 45ff3d712 (the scratch tree, no file of the repo changed). MEASURED unless a line says otherwise. Nothing is mended; nothing is judged by eye.

## The runs

- `pace1`: HEAD 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a on agent/scenes-far-play (origin/main: b1174227d6ffd53197592c6b9af781cc8f6db855); START 6:07:05 PM MT, Dec 10, 2026; END 6:09:47 PM MT, Dec 10, 2026; RC 0
- `pace2`: HEAD 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a on agent/scenes-far-play (origin/main: b1174227d6ffd53197592c6b9af781cc8f6db855); START 6:10:26 PM MT, Dec 10, 2026; END 6:12:00 PM MT, Dec 10, 2026; RC 0
- `pace3`: HEAD 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a on agent/scenes-far-play (origin/main: 5d548964ccbbc855e2fee28422044d2533711672); START 6:13:14 PM MT, Dec 10, 2026; END 6:15:24 PM MT, Dec 10, 2026; RC 0
- `rooms1`: HEAD 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a on agent/scenes-far-play (origin/main: 5d548964ccbbc855e2fee28422044d2533711672); START 6:17:24 PM MT, Dec 10, 2026; END 6:17:39 PM MT, Dec 10, 2026; RC 0

WHO and COMMAND stand in each run's `.head.txt`; the raw logs are `<run>.raw.log`; the cases as run are the `zz-n3806-*.txt` files.

## 1. A slower mean pace: he gets out, at every pace played

The performer's whole take, with the move he asks scaled in the states of the escape alone (a scaled move is a stick held in part, or a mean pace; it is not keys that stop and go). He goes on from what the walk gives back.

| his legs in the escape | ticks of the whole take | ended in | acts | set-backs | refused |
|---|---|---|---|---|---|
| never runs (walks, full keys) | 41,636 | `escape.away` | 77 of 77 | 0 | 0 |
| three quarters of his pace (run kept) | 42,986 | `escape.away` | 77 of 77 | 0 | 0 |
| half of his pace (run kept) | 46,664 | `escape.away` | 77 of 77 | 0 | 0 |
| never runs, half of a walk | 47,352 | `escape.away` | 77 of 77 | 0 | 0 |
| a quarter of his pace (run kept) | 57,722 | `escape.away` | 77 of 77 | 0 | 0 |
| three eighths of his pace (run kept) | 50,352 | `escape.away` | 77 of 77 | 0 | 0 |

The rule that carries him (src/walk/timing.ts, `waterNext`; config `walk.build.escapeWaterHeldBelowEyesM`): in a tick in which he comes nearer the way out the water rises no higher than 0.25 m below his eyes; it rises freely in a tick in which he stops or turns back.

## 2. Keys that stop and go: the performer's take stops at the heart's first set-back

The same take, his move let through whole for `on` ticks of every `period` in the states of the escape and no key held in the others.

| his keys in the escape | ended in | acts | set-backs |
|---|---|---|---|
| stops and goes, keys held 1 tick of 4 | `escape.heart` | 67 of 77 | 1, at tick 35,775, by "The rising water in the heart" |
| stops and goes, keys held 15 ticks of 60 | `escape.heart` | 67 of 77 | 1, at tick 35,778, by "The rising water in the heart" |
| stops and goes, keys held 60 ticks of 240 | `escape.heart` | 67 of 77 | 1, at tick 35,763, by "The rising water in the heart" |
| stops and goes, keys held 30 ticks of 60 | `escape.heart` | 67 of 77 | 1, at tick 35,481, by "The rising water in the heart" |

The performer's list ends at any set-back (src/perform/whole.ts, "a set-back took the walker"), so this play cannot say whether a later try gets him out. Section 3 does.

## 3. Room by room, from the set-back's own point, two tries

The walker is put on the room's point in the state a set-back puts him back to, the room's water as a set-back leaves it, and goes the layout's way out to a body's width before the end of the room's stretch (the log run by the lane beside its dead logs), keys whole for `on` ticks of every 60 and none in the others, the count his own from the start of a try. A second try starts as the first did and ends as it did: a pattern that is set back once is set back every time.

`4 rooms; a standing walker has 2 times the room's time; a tick 0.016666666666666666 s; walk 1.3 m/s, run 2.6 m/s, wading 0.7 m/s; held below his eyes 0.25 m`

| keys held, of 60 ticks | the heart | the flooded room | the hall of roots | the log run |
|---|---|---|---|---|
| 60, walking | through, 398 ticks | through, 987 ticks | through, 1,302 ticks | through, 1,079 ticks |
| 50, walking | through, 502 ticks | through, 1,178 ticks | through, 1,562 ticks | through, 1,289 ticks |
| 45, walking | through, 569 ticks | through, 1,303 ticks | through, 1,722 ticks | through, 1,424 ticks |
| 40, walking | through, 666 ticks | through, 1,469 ticks | through, 1,942 ticks | through, 1,599 ticks |
| 30, walking | SET BACK at 855 ticks; again at 855 | through, 1,983 ticks | through, 2,592 ticks | through, 2,129 ticks |
| 30, running | through, 552 ticks | through, 1,933 ticks | through, 2,591 ticks | through, 2,127 ticks |
| 15, walking | SET BACK at 1,447 ticks; again at 1,447 | SET BACK at 2,806 ticks; again at 2,806 | SET BACK at 2,870 ticks; again at 2,870 | SET BACK at 2,208 ticks; again at 2,208 |
| 15, running | SET BACK at 1,159 ticks; again at 1,159 | SET BACK at 2,806 ticks; again at 2,806 | SET BACK at 2,870 ticks; again at 2,870 | SET BACK at 2,208 ticks; again at 2,208 |

Section 2 and this table differ in the heart with the keys held 30 ticks of 60 and the run kept: in the take he is set back, from the set-back's point he is through. In the take the heart's water has risen since the altar, where his acts hold him, before he sets out; from the set-back's point it starts at the room's own height. So his first crossing there is the harder one. (The cause is read from the two starts, STATED; it is not measured apart.)

The rooms as the case read them:

- `The rising water in the heart`: back to `escape.altar` at [-0.10, -1.00, -45.90]; its time 9.93 s (596 ticks); its stretch 6.55 m, 3 points; water from y -1.200, floor y -1.000, rise 0.0931 m/s
- `The rising water in the flooded room`: back to `escape.farDoor` at [0.00, -2.20, -38.95]; its time 17.51 s (1050 ticks); its stretch 11.86 m, 6 points; water from y -0.800, floor y -2.200, rise 0.0071 m/s
- `The rising water in the hall of roots`: back to `escape.stairTop` at [0.00, 0.00, -28.60]; its time 22.29 s (1337 ticks); its stretch 15.20 m, 1 points; water from y 0.500, floor y 0.000, rise 0.0258 m/s
- `The rising water in the log run`: back to `escape.hallDoor` at [0.00, 0.00, -13.00]; its time 17.14 s (1029 ticks); its stretch 11.60 m, 3 points; water from y 0.500, floor y 0.000, rise 0.0335 m/s

## What it says

- A person who keeps moving toward the way out gets out at every pace played, down to a quarter of the performer's, with no set-back. MEASURED.
- A person whose keys stop and go gets through all four rooms with the keys held two thirds of the time or more; with the keys held half of the time he gets through three rooms walking and through the heart only running; with the keys held a quarter of the time he is set back in every one of the four rooms, walking or running, on the second try as on the first. MEASURED.
- So a quarter pace made of whole keys does not get out of the heart, nor of any later room, however often he tries: the water's rule gains on every tick he stands, and a set-back gives the next try the same water. That is the rule as the kit words it (the water gains on a walker who stops); whether it is wanted for a person on keys is not mine to say. UNKNOWN: what share of standing a real person on a desktop has.
- No mend is made. The numbers a mend would touch are far's (src/scenes/escape/system.ts, the room's rise after a set-back) and the walk's (`waterNext`, `escapeWaterStandingTimes`).
