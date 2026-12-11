# The deputy's note n4008: the idol's reach, and what holds the tools in a session (written 12:58 AM MT, Dec 11, 2026, from the clock)

Two measures, by node and by reading. Nothing under `src` was written. Beside this file: the script as it ran (`idol-reach.test.mjs.txt`, laid in `tests/hands` for the run and moved out after; its runner `idol.sh.txt`), its lines (`idol-i2.lines.txt`), every walk as a row (`idol-i2.tsv`), the times (`idol-i2.done.txt`: 12:56:07 to 12:57:03 AM MT, rc 0).

## 1. The idol's reach (MEASURED, run i2)

How it was measured: the whole take is played in node to the tick before it takes the idol (tick 34271; the table at `heart.freed`). From there, and from the 51 free places on rings of 1, 1.5 and 2 m round the idol every 10 degrees, the walk itself (`stepState`) steps a walker who walks where his head looks, his head turned to the idol at every tick, until his feet stand for a second. The shoulder is `shoulderOf` of `src/hands/rig.ts`; the arm is `hands.build.arm.upperArmM` (0.3 m) and the forearm of `src/hands/skin.json` (`arm.elbow`, 0.279 m): 0.579 m from shoulder to wrist; a closing hand takes the idol within `hands.build.reachM` (0.35 m) of it less half its width (0.15 m) (`src/hands/systems.ts` line 35, `gapToThing` of `src/hands/places.ts`).

- The idol lies at -0.100, 0.250, -46.900, 1.25 m above his feet (-1.000). The altar and the tree's root flare stand round it.
- All 52 walks end standing. 24 end at one place, before the altar: feet -0.100, -1.000, -46.000, 0.900 m from the idol on the plan, stopped by the altar. It is the place the take itself takes it from. The other 28 end against the root flare and the altar's sides, 1.111 m to 1.282 m from it.
- At the nearest place, eyes 1.65 m up: each shoulder is 0.989 m from the idol's middle, 0.839 m from it by the taking's measure; the arm and the taking distance give 0.929 m. **It reaches, by 0.090 m**, with either hand, the arm held out straight. The hand's place lies 0.090 m from the wrist (MEASURED at that tick); that is not counted in, so the true margin is that or more.
- From the 28 places at the sides it does not reach (by 0.115 m at 1.112 m on the plan, by 0.281 m at the farthest).
- A short person: the config names none (one eye height, `walk.eyeHeightM`; the arm's keys call themselves "a grown man's measure"). With the config's arm at lower eyes, at the same place: 1.50 m reaches by 0.109 m, 1.35 m by 0.105 m, 1.20 m by 0.079 m, 1.00 m by 0.011 m. With the arm made shorter in the share of his eye height (not a number of the config; `idol-i2.scaled.txt`): 1.50 m reaches by 0.056 m, 1.35 m stands on the edge (0.000 m), 1.20 m does not reach by 0.080 m, 1.00 m by 0.217 m.
- UNKNOWN: whether a headset walker who leans his head over the altar comes nearer than the walk lets his feet; nothing here measures a lean.
- No change is needed in my folder for a grown walker. The margin is thin and lies in `hands.build.reachM`, a config number ("free to tune"), not mine to change.

Run i1 (`idol-i1.*`) measured the stone disc by a mistake of the script (it took the first thing that rides nowhere). Its lines are the disc's, as it lies in the shallows at tick 8409: from where the take stands (0.561 m from it on the plan) a shoulder is 0.910 m from its middle, 0.710 m by the taking's measure, against 0.929 m.

## 2. What holds the machete, the lantern and the stowing in a session (by reading)

What the way asks of the hands (the table, `src/walk/areas/*.ts`, the acts with `needs.inHand`): a cut with the machete at the boardwalk's curtain (02), the causeway's vines (03), the gate's vines (04), a rope of the log run (05), the root curtains, the thin roots and the webs (06), the roots round the idol (08); the lantern's light on the murals and on the spider (06); the hits on the spider with the machete (06); the disc fitted (04); the idol in the hand at the look back (09).

Held in a session of the headset emulator:
- machete and lantern taken by a squeeze at the dock, and put away where they ride by letting go there: `tests/hands/page.test.mjs` line 389.
- the machete drawn from where it rides and swung across the vines of one unit until the table has them cut, the disc set down beside: `tests/hands/disc-emulator.test.mjs` line 131 (lines 268 to 312).
- the disc fitted and turned home; the idol taken and carried to the boat: `tests/hands/route-emulator.test.mjs`.
- a thing let go near, lost and back, arriving without a tool: `tests/hands/dropped-emulator.test.mjs`, `lost-emulator.test.mjs`, `arrive-emulator.test.mjs`.

Held by no session: the lantern drawn from its hook on the belt and its light on the murals and on the spider; the hits on the spider; every cut but one unit's vines (the curtain, the other vines, the rope, the root curtains, the thin roots, the webs, the roots round the idol); the machete put back after a cut on the way. No case holds the three end to end in one session.

Held by node and by the desktop, not by a session: the whole take goes the whole way in one go with the desktop's hands (41,152 ticks, ends `escape.away`) and does the acts its way needs (not counted here act by act), and my route case plays that take in the page as far as the hand-over ticks; `src/hands/tools.test.ts` (taken, put away, drawn again, lines 104 and 131), `src/hands/draw.test.ts` line 173 (the swing only at speed, the lantern up only while up), `tests/hands/desk-run.test.mjs` line 282 (the cut on a desktop page).

What a session adds over these is where the hands are: a controller's place, not the desktop's aimed hand. The state reads the same two things either way: the blade's tip speed against `swingMinSpeedMps`, and the lantern's hand against `lanternUpBelowEyesM` under his eyes (`src/hands/slot.ts` lines 137 and 142).

The least case with no page that would hold them (a plan; nothing built):
1. One node file, `tests/hands/route-hands.test.ts`: the whole take is played in node; at the tick before each act of the table that needs a thing in a hand, the take's inputs are left and the hands are given as controllers give them, each no farther from its shoulder than the config's arm.
2. There the blade is drawn from where it rides and swung across the thing, or the lantern drawn and held up, or the spider hit; the case expects the table to take the same step the take took, and then the thing put back where it rides.
3. One case an act, every number from the config and the table; about a minute a run by the take's own time in node (56 s for the run above, the walks in it), so a quick file or a short slow one, as the deputy lists it.
