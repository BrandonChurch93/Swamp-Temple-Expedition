# Note n3776, far: can the hand acts of far's rooms be done from a desktop, by node

Written by far (the agent `scenes_far_builder`), Dec 10, 2026. Every number below is MEASURED by a node case of this folder unless it is marked STATED or UNKNOWN. Nothing was drawn, no page was run, no file of the repo was changed, nothing is handed in.

## What was asked

Line 1 of far's five lines (first report): whether a person at a desktop can do the hand acts of far's rooms. The near half is held from a desktop by `tests/scenes/hands-on-desk.test.ts`; no test on main 45ff3d712 holds the far half that way. The deputy (note n3792, 5:50 PM MT): measure it by node; say whether the case adds anything walk's follower does not, and build only that.

## The three runs

| run | what | HEAD | START | END | RC |
|---|---|---|---|---|---|
| desk1 | the reach, tick by tick, the take as it is | `45ff3d712` | 5:46:51 PM MT, Dec 10, 2026 | 5:47:39 PM MT, Dec 10, 2026 | 0 |
| play1 | the take played with all six far units held to a desktop's pose | `45ff3d712` | 5:51:04 PM MT, Dec 10, 2026 | 5:51:55 PM MT, Dec 10, 2026 | 0 |
| play2 | the take played with far's four units held to a desktop's pose | `45ff3d712` | 5:52:45 PM MT, Dec 10, 2026 | 5:54:00 PM MT, Dec 10, 2026 | 0 |

WHO: far (the agent scenes_far_builder), on host space-sandbox, 4 cores. Each run is one file alone, one worker; before each, the count of processes of earlier starts was 0 and the free disk was read (the `.head.txt` files). The COMMANDs, whole:

- desk1: `N3776_OUT=/home/user/workspace/ste/out/work/n3776 npx vitest run tests/zz-n3776-desk.test.ts --maxWorkers=1 < /dev/null > /home/user/workspace/ste/out/work/n3776/desk1.raw.log 2>&1`
- play1: `N3776_OUT=/home/user/workspace/ste/out/work/n3776 npx vitest run tests/zz-n3776-deskplay.test.ts --maxWorkers=1 < /dev/null > /home/user/workspace/ste/out/work/n3776/play1.raw.log 2>&1`
- play2: `N3776_OUT=/home/user/workspace/ste/out/work/n3776 npx vitest run tests/zz-n3776-deskplay.test.ts --maxWorkers=1 < /dev/null > /home/user/workspace/ste/out/work/n3776/play2.raw.log 2>&1`

main moved on to b1174227d while these ran; the runs stand on 45ff3d712. The landings since change, outside tests and the kit's papers, `src/capture/walked.ts` and files under `src/world/` (MEASURED: `git diff --stat 45ff3d712..b1174227d`); whether they change what these cases read is not measured: the cases were not run again on b1174227d.

## The desktop's pose, as the cases hold it

From `config/showcase.json` (`engine.desktop*`) and `src/capture/hand-rest.ts` (`handHeld`), by the rule of `aimAt` in `tests/scenes/hands-walk.ts`:

- the head at 1.65 m, or at 0.6 m while the C key is held; nothing between; tilted within 85 degrees;
- a hand held from 0.22 m to its side of the head and 0.3 m below the eyes, aimed within 85 degrees of where the view faces, reached out 0.3 to 0.9 m in steps of 0.05 m;
- a closed hand counts as where it is asked when it is within 0.1 m of it (`DESK_MISS_M` of the near half's test).

## Run play2: the take, with far's rooms held to that pose

The performer's whole take is played twice in one process: as it is, and with every tick of the flooded room, the side passage, the heart and the escape changed before the walk steps: the head put at 1.65 or 0.6 m, both hands put where `handHeld` holds them nearest to where the performer has them. The performer goes on from what the walk gives back.

| | as it is | held to the desktop in far's four units |
|---|---|---|
| ticks | 41,152 | 41,152 |
| acts of the route | 77 of 77 | 77 of 77 |
| ended in | `escape.away` | `escape.away` |
| set-backs | 0 | 0 |
| refused | 0 | 0 |
| events of the table that name an act | 189 | 207 |
| tools at the end | | the same |

The one difference in the table's events: the free act `free:hand through:water` is counted 55 times, not 37 (a hand crosses the water's surface more often). Every other act is counted alike, and the first occurrences stand in the same order (58 ids). (MEASURED from `deskplay.result.json` of the run, which lies in far's work folder, not here.)

Held ticks 16,386; with a closed hand 16,216; a closed hand more than 0.1 m from where he has it: 0 ticks; the head lowered by C: 2,700 ticks; ticks at which the view had to face another way than his head to bring a closed hand within 0.1 m: 525.

| state | ticks | head lowered (C) | closed-hand ticks | worst miss of a closed hand, m | view turned, ticks | most, degrees | worst miss of an open hand, m |
|---|---|---|---|---|---|---|---|
| `flooded.foot` | 277 | 1 | 277 | 0.088 | 0 | 0 | 0.074 |
| `flooded.under` | 464 | 464 | 464 | 0.053 | 0 | 0 | 0.040 |
| `flooded.under1` | 209 | 208 | 209 | 0.100 | 6 | 6 | 0.134 |
| `flooded.catch1` | 847 | 0 | 847 | 0.096 | 0 | 0 | 0.084 |
| `flooded.catch2` | 373 | 0 | 373 | 0.051 | 0 | 0 | 0.025 |
| `flooded.catch3` | 507 | 0 | 507 | 0.054 | 0 | 0 | 0.027 |
| `flooded.open` | 1239 | 0 | 1239 | 0.100 | 2 | 1 | 0.083 |
| `sideroom.cell` | 704 | 640 | 704 | 0.097 | 0 | 0 | 0.126 |
| `sideroom.read` | 2211 | 452 | 2211 | 0.081 | 0 | 0 | 0.078 |
| `heart.chamber` | 957 | 0 | 957 | 0.056 | 0 | 0 | 0.026 |
| `heart.altar` | 39 | 0 | 39 | 0.037 | 0 | 0 | 0.024 |
| `heart.freed` | 1687 | 935 | 1517 | 0.100 | 0 | 0 | 0.083 |
| `escape.altar` | 263 | 0 | 263 | 0.099 | 9 | 10 | 0.025 |
| `escape.heart` | 527 | 0 | 527 | 0.025 | 0 | 0 | 0.037 |
| `escape.farDoor` | 1 | 0 | 1 | 0.008 | 0 | 0 | 0.021 |
| `escape.flooded` | 996 | 0 | 996 | 0.080 | 0 | 0 | 0.073 |
| `escape.stairTop` | 16 | 0 | 16 | 0.018 | 0 | 0 | 0.024 |
| `escape.roots` | 1172 | 0 | 1172 | 0.079 | 0 | 0 | 0.100 |
| `escape.hallDoor` | 1 | 0 | 1 | 0.014 | 0 | 0 | 0.015 |
| `escape.logrun` | 1409 | 0 | 1409 | 0.100 | 496 | 16 | 0.120 |
| `escape.forecourt` | 154 | 0 | 154 | 0.100 | 12 | 13 | 0.025 |
| `escape.flight` | 1093 | 0 | 1093 | 0.025 | 0 | 0 | 0.051 |
| `escape.boat` | 581 | 0 | 581 | 0.099 | 0 | 0 | 0.048 |
| `escape.away` | 659 | 0 | 659 | 0.053 | 0 | 0 | 0.038 |

Read by room:

- **Flooded room.** The head goes under the water with the C key: lowered at 464 of 464 ticks of `flooded.under` and at 208 of 209 of `flooded.under1`. The rings are pulled with the head up or lowered as the rows say; no closed hand is more than 0.100 m off.
- **Side passage.** The head is lowered at 640 of 704 ticks of `sideroom.cell` and 452 of 2211 of `sideroom.read`; the journal is taken and read.
- **Heart.** The idol's lift: the head is lowered at 935 of 1687 ticks of `heart.freed`; at 291 ticks the head stays up where the performer's is lowered a little, and the hands still come within 0.100 m.
- **Escape.** No tick with the head lowered; the view turned by up to 16 degrees at 496 ticks of `escape.logrun`.

## Run desk1: the reach alone

The take as it is; at every tick of the six far units at which a hand is closed, the least distance from the performer's hand to a point the desktop's hand can hold from the same feet, the view facing any way. Nine spans of a closed hand: all nine WITHIN (worst 0.100 m, which is the allowance: a tick is not tried with the head lowered while it is within the allowance with the head up); OUTSIDE: 0 in every unit. The spans, whole, are in `desk1.lines.txt`.

## Run play1: why it says nothing of far's rooms

With all six far units held, the performer stopped at a check of his own in the log run (not far's unit): 30 of 77 acts, ended in `logrun.cut1`, stopped at `hold lantern` ("the table stands in `logrun.cut1`, not in `logrun.sill`, or a thing is not where the act leaves it", tick 14,444), 0 set-backs, 0 refused. The table had stepped on before the step of his list that expects it in `logrun.sill`. Why it stepped early is UNKNOWN (not looked into: the log run and the roots are not far's); it is the order of the performer's own list that stopped him, not a set-back and not a refusal.

## What this does and does not show

- Shows (MEASURED): the poses a desktop can hold are enough for every hand act of far's four units, the head under water included, and for the whole escape, with the table ending in its last state and no set-back.
- Does not show: the device itself (keys, mouse, wheel, buttons) and the speed of a mouse; the legs (they go as the performer asks, not by W, A, S, D); anything on a page. The rig's heading is the performer's, with his head's turn kept: for the hands this is the same in the world as a desktop's rig that faces where his head faces (STATED from the sum of `handHeld`; not measured apart).
- Walk's follower (STATED by the deputy, n3792: 59 of 59 states to `escape.away` from the desktop's device at 5:47 PM MT) is the stronger proof of the device. It is on no branch of the remote at the time of writing (MEASURED: no `agent/walk*` branch has moved since Dec 9), so far has not read it. If it steps the walk with the device's own inputs through all 59 states, these cases add no proof of play to it; they add the table above (where C is needed, how far the hands are off) and that the performer's own take keeps within a desktop's reach in far's rooms. Nothing is built from them.

## Files

`desk1.*`, `play1.*`, `play2.*` (`.head.txt` with WHO, HEAD, COMMAND; `.end.txt` with RC; `.raw.log`; `.lines.txt`), and the three cases as they ran (`zz-n3776-desk.test.ts.txt`, `zz-n3776-deskplay.play1.test.ts.txt`, `zz-n3776-deskplay.play2.test.ts.txt`). The cases are scratch files: they were copied into the scratch tree for the run and moved out after it.
