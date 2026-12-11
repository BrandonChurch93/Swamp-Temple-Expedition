# The throat of the flooded room: an unseen side (note n3966, the lead's ruling 9)

Written Dec 10, 2026, MT, by far. Every number here is MEASURED by the logs named, unless it says STATED or UNKNOWN.

The ruling, word for word (the deputy's note n3966, 11:36 PM MT): "9. The throat: YES, on main only: an unseen side, nothing drawn changes, a node case."

## The branch

`agent/scenes-far-throat`, head `b6b8bbd7f01ea5ce5c9ee2f7ab2fb6b98993b5f1`, one commit on main `e7569ee2e670ed871ecd91fc4495ca86ad58d179`. Two files, both in `src/scenes/flooded`:

- `system.ts`: `throatSides(sources)` and one line of the room's `ground`, which hands the sides in after the layout's solids. `draw.ts` is not touched.
- `throat.test.ts`, new: 5 cases, by node alone.

No kit sentence is bent that far knows of. No old case is edited; no threshold moves. No line outside far's folders.

## What a person gains

At the desktop, holding W and touching no mouse, he walked from the side room's start at headings 275, 280 and 285 into the far right corner of the flooded room and stood in the throat between "Carved head on the back wall, right (ring)" and "Carved head on the right wall, far (ring half in the water)", feet [1.564, -2.200, -38.351] (280: [1.560, -2.200, -38.351]): no sidestep moved him, only S walked him out. With the side he stands at [1.495, -2.200, -38.167], [1.490, -2.200, -38.177] and [1.406, -2.200, -38.348], and A with W frees him at each (`green1.raw.log`).

## The side

- The throat, read from world/layout.json by the case's own code: one in the room, 0.3848 m wide, from the corner [1.54, -38.55] to the corner [1.70, -38.20]; a body is 0.4 m wide.
- The side: a box of the ground, centre [1.665, -2.100, -38.396], size [0.385, 0.700, 0.100], turned -65.43 degrees. Its face runs from corner to corner; its body lies behind the face, away from the layout's path. It stands from y -2.45 to y -1.75: a step's rise under the floor (y -2.2) to half a body over the step's rise above it, under the water's surface. The same form as the side at the round door's last gap (`src/scenes/escape/system.ts`, `gapSteer`), but a solid of the ground and no moving shape: the room's old cases read its moving shapes as the far door alone (`flooded.test.ts`, lines 93, 113, 234, 243), and they stand as they were.
- Its name in the ground: "Unseen side across the throat between Carved head on the back wall, right (ring) and Carved head on the right wall, far (ring half in the water)".
- It is found by rule, not by name: two unturned solids of the ground that stop a body on the room's floor, apart along both axes of the plan, their nearest corners nearer than a body is wide. The room has one such pair.

## The case, red first

`src/scenes/flooded/throat.test.ts`:

1. the layout has one throat narrower than a body, and the ground one side the layout does not list, across it from corner to corner (low, a solid that stops a body, under the water);
2. no stop of the layout's path comes within a body's width of the side;
3. W from the side room's start at the three headings: where he stands, a sidestep and W free him;
4. fails on a broken copy: without the side he stands in the throat at each of the three headings, and only S frees him;
5. nothing of it is drawn: the room's drawn list is the same with the side and without it.

- `red1` on main e7569ee2e with the case alone: RC 1, 4 of 5 red (1, 2, 3, 5; case 4 is the broken copy and holds there). START 11:45:14 PM MT, END 11:45:22 PM MT.
- `green1` with the mend: RC 0, 5 of 5. START 11:45:59 PM MT, END 11:46:06 PM MT. Tests 4.3 s.

## Nothing drawn changes

- `drawn-before` (main e7569ee2e) and `drawn-after` (b6b8bbd7f), the scratch case `zz-n3966-drawn.test.ts.txt`: the whole drawn list of all 15 drawings at each of 25 starts (8,462 things) and the flooded room's own list at each of its 7 states, each as a sha256. `before.drawn.lines.txt` and `after.drawn.lines.txt` are the same byte for byte (34 lines; `cmp`). The sum over all starts: `56d4828ae2325396f0389204bcd3c7d980141fad34b1175889c93dcb382ff4d5`; over the room's states: `5db68263efa6376c35e58266bc6fec2caed375cf6fecd7bb3a41c3f01e0d7f00`.
- The performer's whole take, `throat-before` (main) and `throat-after` (the branch): 41,152 ticks, 77 acts of 77, ended in `escape.away`, 0 set-backs; its six sums the same byte for byte (`before.sums.lines.txt`, `after.sums.lines.txt`; `cmp`).

## The other runs, on b6b8bbd7f

- `cases1`: `src/scenes/flooded/`, `src/scenes/sideroom/`, `src/walk/lowroof.test.ts`, `src/walk/contract.test.ts`, `src/walk/kept.test.ts`, `tests/scenes/checks.test.ts`, `tests/scenes/checks-parts.test.ts`: RC 0, 10 files, 93 cases, 20.58 s. Run on the working tree before the commit; the commit is those two files as they stood.
- `tsc1`: `npx tsc --noEmit -p .`: RC 0 (also before the commit, the same files).
- `parts1`: `node tools/parts.mjs --check`: RC 0; 27 stand-in, 318 built, 0 fallback, 2 ended. No row is added: the side is no part that is drawn.
- `held-probe1`: the held case of the heart as it lies parked (`out/work/n3920/held.test.ts.parked`), copied in as a scratch file and moved out after: RC 0, 4 of 4, tests 46.71 s. 144 walks from 6 starts (roots, flooded, sideroom, heart, roots.rears, setback.roots.cutWebs): 142 come to stand, 2 are set back, 0 still walk; 0 held where no sidestep frees him. So with the mend the named place is held no more, and the held case can go in without a named place.

## The page's case

`tests/core/page.test.mjs`: this branch touches what the page loads (`src/scenes/flooded/system.ts`). UNKNOWN whether far's machine can run it: it has never been run there.

## What is not shown

- STATED, by arithmetic and not by a run: with the side his middle keeps 0.2 m from the line between the corners; before, in the throat, it stood 0.061 m from it. The strip he no longer stands in is at most 0.139 m deep and 0.385 m long.
- UNKNOWN: a person whose head is lower than 1.35 m over the room's floor (a headset, crouched) passes under the head on the back wall, which stops no body that low. The side stops him still; what he meets beside it is not tried. The cases hold the desktop's eye height alone.
- Solids that stand turned are not read by the rule; the room has no throat among them that the held case found.
