# Note n3800, point 1, far: why the performer stopped in `logrun.cut1` when the log run was held to a desktop's pose

Written by far (the agent `scenes_far_builder`), Dec 10, 2026. MEASURED by one node run unless marked STATED or UNKNOWN. Nothing drawn, no page, no file of the repo changed, nothing mended.

## The finding, in short

**It is no stop for a walker.** Held to a desktop's pose, the machete in his hand cut the first rope 195 ticks earlier than the performer's list does it (tick 14,236, not 14,431), while he was still drawing it on the sill and before he took the lantern. The table went on to `logrun.cut1` as it should for a cut rope. The performer's own list then asked `hold lantern` and looked for the table in `logrun.sill`; finding it in `logrun.cut1`, he stopped. The walk refused nothing and set him back nowhere; from where he stopped the table gives a walker both acts of that state.

## The run

- WHO: far (the agent scenes_far_builder), on host space-sandbox, 4 cores
- HEAD: 45ff3d7122d8f5cf32d1cc6fbf56af880d97374a on agent/scenes-far-play (origin/main: b1174227d6ffd53197592c6b9af781cc8f6db855)
- COMMAND: `N3776_OUT=/home/user/workspace/ste/out/work/n3776 npx vitest run tests/zz-n3800-sill.test.ts --maxWorkers=1 < /dev/null > /home/user/workspace/ste/out/work/n3776/sill1.raw.log 2>&1`
- START 6:03:57 PM MT, Dec 10, 2026; END 6:05:21 PM MT, Dec 10, 2026; RC 0; processes of earlier starts before it: 0; no tracked file changed.

Three plays of the performer's whole take in one process. The desktop's pose is the one of `records/n3776/desk.md`: the head at 1.65 or 0.6 m, each hand where `handHeld` puts it nearest the performer's, turned as the desktop holds a hand.

| play | what is held to the desktop | ticks | acts | ended in | the first rope cut at tick | set-backs | refused |
|---|---|---|---|---|---|---|---|
| A | all six far units | 14,504 | 30 of 77 | `logrun.cut1` (stopped at `hold lantern`) | 14,236 | 0 | 0 |
| 0 | nothing (the take as it is) | 41,152 | 77 of 77 | `escape.away` | 14,431 | 0 | 0 |
| B | all six, but not while the table stands in `logrun.sill` | 40,902 | 77 of 77 | `escape.away` | 14,431 | 0 | 0 |

## What stood at the tick of the early cut (play A against play 0, the same tick)

Both stand on the sill, feet at [0.000, 0.000, -0.599], the machete drawn into the main hand between ticks 14,176 and 14,206, the lantern still riding.

| before tick 14,236 | the blade's tip | its speed | the table after the tick |
|---|---|---|---|
| A, held to the desktop | [0.150, 1.139, -1.404] | 2.55 m/s | `logrun.cut1`, by `logrun.sill:cut:rope` |
| 0, as it is | [0.137, 1.250, -1.353] | 0.83 m/s | `logrun.sill` |

The ropes' reach is a box over each log that still swings, the whole width of its swing, from the log's top to the roof (`reachOf`, `src/scenes/logrun/system.ts`); the act is done when the shape of the tool in a hand meets it (`report`, `src/scenes/logrun/blockout.ts`, by `tool`): no swing is asked. The boxes of logs 2 and 3 as A ended are 2.0 m long in z, about z -4.4 and -6.4; the first log's box, by the same sum, would begin near z -1.4 (STATED from those two; its own numbers were not printed, since it was down by then). In A the tip came to z -1.404; in the take as it is it stood at z -1.353 at that tick, 0.05 m short. The desktop holds a hand turned along its aim, so the blade points ahead of the walker; the performer's own hand held it flatter and nearer. That is the whole difference.

In the take as it is the rope is cut at tick 14,431 from feet at [0.000, 0.000, -0.840], both tools in hand, the blade inside the first log's reach.

## Is a walker stopped there: the table's own word

Where A stopped the table stands in `logrun.cut1` with the machete and the lantern both in a hand (the lantern was taken after the cut). The acts a walker has from there: `logrun.cut1:cut:rope` (to `logrun.cut2`, asks the machete in a hand) and `logrun.cut1:go` (to `logrun.logs1`). Asked of the table from that state: `cut rope` yes; `go` yes; `hold lantern` no, "it does not ride" (it is in his hand already). `logrun.cut1` is the state the route itself passes (the outline cuts one rope and goes).

## Play B: the rest of the log run and the roots, held to the desktop

With the sill alone left as the performer plays it, all six far units held: 77 of 77 acts, `escape.away`, no set-back, nothing refused; 26,471 ticks held, 26,323 with a closed hand, none more than 0.100 m from where he has it.

| state | ticks | head lowered (C) | closed-hand ticks | worst miss, m | view turned, ticks | most, degrees |
|---|---|---|---|---|---|---|
| `logrun.cut1` | 739 | 0 | 739 | 0.090 | 0 | 0 |
| `logrun.logs1` | 336 | 0 | 336 | 0.100 | 31 | 2 |
| `logrun.past` | 512 | 0 | 512 | 0.100 | 86 | 28 |
| `roots.curtains` | 253 | 0 | 253 | 0.079 | 0 | 0 |
| `roots.murals` | 3296 | 0 | 3296 | 0.100 | 0 | 0 |
| `roots.thin` | 316 | 0 | 316 | 0.099 | 3 | 9 |
| `roots.webs` | 954 | 0 | 954 | 0.100 | 30 | 23 |
| `roots.cutWebs` | 841 | 0 | 841 | 0.065 | 0 | 0 |
| `roots.rears` | 942 | 0 | 942 | 0.025 | 0 | 0 |
| `roots.opening` | 741 | 0 | 741 | 0.100 | 279 | 115 |
| `roots.fallen` | 605 | 0 | 605 | 0.050 | 0 | 0 |
| `roots.far` | 588 | 0 | 588 | 0.025 | 0 | 0 |

In `roots.opening` the view has to face up to 115 degrees away from where the performer's head looks, at 279 ticks, to bring a closed hand within reach: a person at a desktop turns to what the hand works at.

## What it means, and what is not known

- For a person at a desktop (MEASURED for the pose, not for the device): a machete drawn on the sill and aimed a little ahead cuts the first rope at once. That is the act the route wants there, done early; the route goes on from `logrun.cut1`.
- The stop is the order of the performer's list (`src/perform/whole.ts`: an act is looked for from the state the outline has, and `hold lantern` was looked for in `logrun.sill`). The performer is not a person; nothing of this lies in far's files, and nothing is mended.
- UNKNOWN: whether a first rope that is cut by a hand that only carries the machete is wanted (it asks no swing); that is the log run's reach, near's to say. UNKNOWN: anything on a page.
- STATED by near (mail of 6:06 PM MT, by node on main 45ff3d712): with all 15 systems the whole take passes `logrun.cut1`; in `logrun.cut1` the fallen first log shuts the middle and the way is along a wall.

## Files

`sill1.head.txt` (WHO, HEAD, COMMAND), `sill1.end.txt` (RC), `sill1.raw.log`, `sill1.lines.txt` (every line the case said), `zz-n3800-sill.test.ts.txt` (the case as it ran; a scratch file, moved out of the scratch tree after the run).
