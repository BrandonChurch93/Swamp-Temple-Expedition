# The Landing's water: the reading before any build

Room waters builder, Dec 12, 2026, Mountain Time. A reading only: nothing built, nothing drawn, no test run.
Words used: READ (from code, a file or a picture already on GitHub), RECKONED (worked out from read numbers, not
measured), UNKNOWN.

## What was read

- The base `agent/landing-quality` 3cba142f1a92cbe87a0deb9827f6e935cf7b905a. It sits on main 8b1ba72c3 (READ: the merge base is main's head).
- The landing builder's water tries `agent/landing-quality-water` f93e7de888f47b2d3a36dd80956ac1f4057c2560 (read, not built on).
- Its report `agent/landing-quality-report` f71627607, `landing-quality/REPORT.md`, and three pictures there: round 4 beside S01, round 4 alone, the third water try beside S01. No planning-era picture was opened.
- `kit/04-LOOK.md` line 29 (the water), `kit/02-SUBJECT.md` lines 76, 194, 485.

## How the Landing's water is drawn in the base (READ)

1. The Landing has no water of its own. `config/look.json` of the base has no `water.byArea`. It is the swamp's common water: `waterFrag` in `src/world/outside.ts`, with the common `water.*` numbers.
2. The surface's slope is a sum of: nine waves (`rippleSlope` 0.018, lengths 0.25 to 3.2 m, weighed by `calmFloor01` 0.35 plus `calmGain` 1.1 times a slow noise); rings (`ringSlope` 0.55, crest falling as 1 over 1 + distance, no glint); wakes (below).
3. The colour: the deep colour (0.034, 0.028, 0.018) times the light, and the mirror by the fresnel share (floor 0.04, power 7.5). The slope only shifts where the mirror is read (`rippleBend` 0.1, fading with distance). No face of a ripple shows the sky unless the mirror happens to hold sky there.
4. On top: scum, duckweed (a noise field plus the shore's gain: `weedShore01` 0.6 inside `weedShoreReachM` 1.6 m of every trunk and of the deck), floating leaves.
5. A wake: two arms at 19.5 degrees behind the mark, each a band of `wakeCrests` 3 crests `wakeCrestWidthM` 0.25 m apart (so 0.375 m to either side of the arm), slope `wakeSlope` 0.06, fading as e to the minus (way behind / arm), arm = speed times `wakeLifeSeconds` 4. Its crests mix toward the horizon's sky colour by `wakeGlint01` 0.02.

## What moves the water at the judged tick (READ)

- `config/showcase.json`, view `landing.test`: preset start, tick 600, the camera of S01.
- `tests/creatures/alligator-marks.test.ts`, case "S01: at the tick of the landing's judged view its mark lies in the frame of the camera of picture S01, moves, and heads away from that camera": the view's tick is the timetable's afloat tick; exactly one moving mark lies in the frame then, the alligator's, on its swim in. It swims at `swimInMps` 1.2 m/s.
- RECKONED from those numbers: the wake's arms are 1.2 times 4 = 4.8 m long (the way behind at which they have fallen to 37%), 0.75 m wide, at slope 0.06 and glint 0.02. That is two faint thin lines behind an animal far off at the picture's left. Where exactly the mark lies in the picture is UNKNOWN to me: the test prints it and I ran no test.
- The boat: READ in the landing builder's report, it has just come to rest at tick 600 and gives no mark in the base.

## What the pictures show (READ; my reading of two pictures, checked by no draw)

- S01: dark glossy water, finely rippled over the whole near field on the left, bright sky in the ripples' faces. The ripple lines are not even: they run slanted and close toward the swimming animal ahead at the left, whose wake they are, and they are widest and brightest near the camera. Right of the dock the water is calmer and mirrors the lit trunks. Thin yellow-green weed in flecks at the dock's foot, dark water between.
- The base: a flat dark mirror with green-brown murk. No ripple, no wake to be seen.
- The reader's five points against the code. All five are my reading, UNKNOWN until a draw shows them:
  - "flat dark green-brown murk, no ripples, sheen or wake": points 2, 3 and 5 above. The waves are slight, show no sky, and the one wake is faint.
  - "hard-edged pale patches at the left edge": the flat mirror of bright sky between trunks. A flat mirror keeps a hard edge; a stirred one breaks it.
  - "a dark ribbed object at left the reader cannot name": most likely the alligator. A creature, not mine.
  - "as green lawn or carpet" at the big trunk's foot: the duckweed the shore gathers there. Far off the flecks go over into an even share (the shader's own fade), so the mat reads as one green sheet.
  - "yellow-green streaks under the dock's right end": UNKNOWN. Weed in sun between the planks' shadows is my guess.

## The tries (READ)

- Round 3 (4c5e23a15): a row `water.byArea` "1" with fine ripples and a glint over the whole area. The lead's ruling of 3:28 PM (n4654): "an even glinting ripple laid over the whole area like a filter does not pass; ripples must have a cause the rule names and die away with distance."
- Round 6 (f93e7de8): the same ripples and glint drawn only where the boat's rings have run (`src/scenes/landing/wash.ts`). The gain was small: the rings reach 0.9 m ahead of the bow and the view's nearest water lies 3 m ahead of the eyes.
- What I take from them: the glint on a leaning face is the right picture of S01's water; the cause was the wrong one. The boat's rings do not reach the view. The alligator's wake does, and S01 shows exactly that.

## The plan, in words (nothing begun)

The weightiest separation I can reach: S01's near water is the alligator's wake, and the base draws that wake as two faint lines.

1. The cause the rule names: "a V behind the alligator" (kit/04-LOOK.md line 29). No ripple anywhere else; the right of the dock stays still as in S01.
2. The wake reaches further and spreads: longer arms, more crests, the band widening with the way behind, so that it lies over the near left water and dies away with the way behind and to the sides.
3. Its leaning faces show the low sky (the glint the wake already has), strong enough to read.
4. First two trial draws on scratch with numbers only (`wakeLifeSeconds`, `wakeCrests`, `wakeCrestWidthM`, `wakeSlope`, `wakeGlint01`), to learn whether numbers alone reach the near water. Only if they do not: one new term in the wake's lines (the band's widening), with its tests.
5. Second, after that and apart from it: the weed at the trunk's foot (the shore's edge), so it reads as flecks on dark water.

## What a ruling must settle before I change anything

- A. Whose files. The Landing's water is the common water: `src/world/outside.ts`, `src/world/look.ts` (the look builder's by their history) and `config/look.json` `water.*` (config: granted keys only). I have no grant for any of them.
- B. Common or by place. The `water.wake*` numbers move every wake of the film: the walker's, the alligator's pass at the escape, and the lantern's shine on a wake. `tests/world/judged-wakes.test.ts` names the judged views that hold one. A row by place (as the try's `water.byArea`) would keep the others as they are, at the cost of new code in the look builder's files.
- C. The first trial needs room: a build wants about 350 MB and the line is 700 MB; the work disk has 929 MB free.
