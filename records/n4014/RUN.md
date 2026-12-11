# n4014: tests/hands/route-hands.test.ts (written 1:28 AM MT, Dec 11, 2026, from the clock)

Branch `agent/hands-route-hands`, commit `78a027a12`, from main `3aeefb12c`; main not merged again. One file in: `tests/hands/route-hands.test.ts`, 495 lines in, 0 out. Nothing under `src`, nothing else under `tests`.

## The run (MEASURED)

`npx vitest run tests/hands/route-hands.test.ts`, on the committed file: start 1:26:55 AM, end 1:27:41 AM MT, rc 0, 12 cases of 12 pass, 45.5 s whole (vitest: import 42.47 s, which is the take played once in node; the cases 2.05 s together). Raw: `a7-done.txt`, `a7-cases.txt`, `a7-lines.txt` (a line a case). `npx tsc --noEmit` rc 0. The three barred words: none (rc 1).

## The cases, in the take's order

| # | take's tick | act | start | what the hands do | result |
|---|---|---|---|---|---|
| 1 | 14431 | cut rope (logrun.sill) | 2 ticks before | put away, 10 ticks of the stick, drawn, slow (no step), swung | cut1, 4 ticks into the swing |
| 2 | 16411 | cut roots (roots.curtains) | 5 before | same, 4 ticks of the stick | murals, 5 ticks in |
| 3 | 20009 | cut thin roots (roots.thin) | 2 before | same, 4 ticks | webs, 5 ticks in |
| 4 | 21291 | cut webs (roots.webs) | 6 before | same, 4 ticks | cutWebs, 5 ticks in |
| 5 | 22557 | hit spider | 150 before | feet as the take's; raised, held, swung | hits 0 to 1, rears, 2 ticks before the take's |
| 6 | 22888 | hit spider | 150 before | same | hits 1 to 2, 3 ticks after the take's |
| 7 | 23218 | hit spider | 150 before | same | hits 2 to 3, 3 ticks after |
| 8 | 23546 | hit spider | 150 before | same | hits 3 to 0, roots.fallen, 7 ticks after |
| 9 | 32586 | cut roots (heart.altar) | 2 before | put away, 32 ticks of the stick, drawn, slow (no step), swung | heart.freed, 5 ticks in |
| - | none | light murals (roots.murals) | where the take first stands in roots.murals | lantern hung, drawn, 76 ticks of the stick, held up | the hall's mark `lit` true |
| - | after 32586 | tools put away | the take's state after its last cut | machete carried to where it rides, let go | rides (the take: tick 34102) |

Every hit landed in the first swing down. The farthest a hand stood from its shoulder in any case: 0.523 m, of an arm of 0.579 m (0.3 m of `hands.build.arm.upperArmM` and the forearm of `src/hands/skin.json`). The blade's tip while carried: 0.80 m/s at most (a swing is 2 m/s); in the swings 8.45 to 9.30 m/s.

## What differs from the words of n4014, and why (three points)

1. "the take played to the tick before each act": the scenes read the hands a tick late, so at the tick before its act the take's own swing is still to be read, and the table steps on the next tick whatever the hands then do (first try `a1-first-tries.txt`: four cuts stepped before the session had done anything). A cut's case therefore starts at the take's last tick before the act at which its blade does not swing: 2 to 6 ticks before. A hit's case starts 150 ticks before the take's hit, with his feet and his head as the take's (its inputs for those ticks) and only the hands given anew: standing still there he was moved: the place asked of the hand was then 8.2 m from its shoulder (`a1-first-tries.txt`, acts 5 to 7; MEASURED. That the spider had him and the fight set him back is my reading, not measured).
2. "the lantern drawn with its light on the murals": the take never sets the hall's mark (MEASURED in the file's first case: `the take lit the murals: false`), and the row leaves the table where it stands. The case holds the hall's own mark instead of a step of the table. It stands after the curtains' cut in the file, because the murals lie behind the curtains: the state `roots.murals` is first reached by that cut.
3. The light on the spider (`roots.rears:light:spider`) is not held: the take does not do it and no scene hands a shape for it. The rings of the flooded hall are grips, outside the list.

## A measure met on the way: the take's cut at the altar comes with a step down (MEASURED, no mend made, nothing changed)

`a5-heart-step-down.txt`. In the take, the blade does not swing in any of the 13 ticks before tick 32585; at tick 32585 his feet go down from -0.940 m to -1.000 m in one tick as he walks on (move forward 0.75), the hands' state says the blade swings, and the table steps at 32586. In the session, with the hand not moved from its shoulder at all, one tick of the stick over the same edge gave the same: feet -0.940 to -1.000 m, the blade at 3.83 m/s, `swings true` at tick 32593, `heart.freed` at 32594. So a drop of 0.060 m in one tick carries the blade at 3.6 m/s, over the 2 m/s of `hands.build.swingMinSpeedMps`, and the hall counts it as a swing. The spider's own measure takes his feet's move out of the blade's ("His step is no sweep", `src/creatures/spider/system.ts`); the hands' state that the halls read does not. Whether that is wanted is not mine to say. The file does not hold it either way: in every cut's case the blade is put away before the stick is pushed and drawn after, so the cut that is held is the hand's.

## The first tries (my set-up, not red of the world)

`a1-first-tries.txt` (start a tick before the act; feet standing in the fight), `a2-first-tries.txt` and `a3-first-tries.txt` (the altar: the head's turn carried the hands, then the step down above). The session was changed in its starting state, in keeping the hands where they are in the world while the head turns, and in putting the blade away before the walk; no check was taken out to pass.

## The page

`tests/core/page.test.mjs` is not touched and need not run beside this: the file is node only and nothing the page loads is changed.
