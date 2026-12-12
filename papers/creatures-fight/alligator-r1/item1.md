# The alligator, round 1: item 1 of n4240 as n4241 has it (a, b, c)

Creatures, Dec 11, 2026. Main `13767c9c23b972231e8baeab2f16a6e06af99ab8`; my branch `agent/creatures-alligator-r1` stands on it, nothing changed, nothing committed there. `dist` built from that head (build.log.txt, RC 0, 7:09 PM MT). No tracked file of main is changed by this paper.

Labels: MEASURED = read by code today; STATED = said by a file or a note; UNKNOWN = not known.

## What was drawn, and when

- 7:10 to 7:18 PM MT, on n4229: the film still of `alligator.test` (2720x1530, state `setback.boardwalk.end`, tick 479; 495.86 s; sha256 `68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e`) and its `standins` view (sha256 `aef65ad1b390dfdfb636951cc5f1573f60e187b11ec0ece793e28e787e0889f1`). still-base.log.txt, still-standins.log.txt.
- 7:20 PM MT, before n4241 reached me: the page's `ids` view of the same frame (4.03 s; sha256 `cdba464e41fe5f2b46e1589b75f5b65a299833c341d8d2b8128bc59114fc1b6f`), read by code alone and never opened. still-ids.log.txt.
- After n4241: no frame drawn. Everything under a, b and c below is by code.
- The pictures and their records lie on my machine in `out/work/stills/`; copies of the three records in `out/work/creatures/moved/r1-records/` (they hold the page's own words, so they are not on this branch).
- The standins view, counted over all 4,161,600 pixels (standins-count.txt): 0 of the stand-in tint, 0 of any red-violet cast, 3 colours in all.

## a. Tick 479: where things fall in the frame (MEASURED)

Two measures that agree: the projection with the still's own camera (frame.mjs, frame-479.json; the tool's lines in view-r1.txt), and the count of the page's `ids` view by part (ids-count.txt).

| thing | across, px of 2720 | down, px of 1530 |
|---|---|---|
| the animal over the water (`alligator.big`, 28,505 px, 0.68 % of the frame) | 1375 to 1785 | 429 to 702 |
| eye on the far side (the skin's, highest point) | 1586 | 470 |
| eye on his side (the skin's, highest point) | 1733 | 506 |
| nose (the skin's first joint) | 1744 | 393 |
| the blade (`hands.machete`, 180,910 px) | 1864 to 2651 | 328 to 1529 |
| the right hand (`hands.main`, 181,188 px) | 2171 to 2719 | 904 to 1441 |
| the left hand (`hands.other`) | 0 to 347 | 715 to 1298 |
| the lantern (`hands.lantern`) | 0 to 865 | 1015 to 1529 |

- Row by row, the least gap between the animal's last pixel and the blade's first is 94 px (row 461). No row holds both the animal and the right hand.
- By rays from his eye (the tool; the blade's and the lantern's files, the built files of the place, the layout's solids): 0 of the 1,076 points of skin over the water are cut by a carried thing, 0 by the scene; all 8 eye rays and the nose's rays over the water are clear.
- So, by code, the head at 479 is not behind the blade or the right hand. This reads against the first clause of fault alligator-1 ("the head is behind the machete and the right hand"). Both lines are named here; I settle neither.

What does hide the face at 479 (MEASURED, view-r1.txt, view-r1b.txt):

- It heads 153.3 degrees off the way to his eye (0 = straight at him, 180 = straight away): he sees it from behind and above (his eye stands 23 degrees up from its eyes).
- Of the 130 points of each eye ball, at most 16 can be seen from anywhere (from the side, at the eye's own height); the rest lie inside the lids.
- At 479 he sees 0 points of the far eye and 7 of the near one: a patch of about 5 by 9 px (frame 0.640 to 0.642 across, 0.339 to 0.345 down).
- The ball's mirror of the flame is 49.0 degrees off its nearest seen point. With the look's surface of today (config/look.json, `surfaces.byName.alligator-eye`, its own note: "The look has no pass yet that sends a light back along its own way; the shine is the wet ball's mirror of the flame") no eye can shine at this tick. The eyes are 4.9 and 5.1 m from the flame.
- How it rides at 479: head 828 of 4,937 points over the water, the highest 0.070 m over it; trunk 248 of 6,846, the highest 0.050 m; tail none (its highest 0.143 m under).

## b. Tick 404, then 384 and 365 (MEASURED; the paper of n3734 run again on today's main)

The tool of Dec 10 (`papers/alligator-view/alligator-view.mjs` on this branch) run again on main 13767c9c2 gives the same bytes as on Dec 10 for both rules (view-middle.txt, view-eyes.txt).

- His feet `[0,-0.7,40.6]` and eyes `[0,0.95,40.6]` at 404, 384 and 365 equal those at 479.
- Rays against deck, planks, stems and the built files of the place: no eye ray and no nose ray is cut at any of the three ticks.

| tick | heads, deg off the way to his eye | eyes from his eye, m | eyes from the flame, m | near eye seen, points of 130 (far eye: 0) | mirror of the flame off the nearest seen point, deg |
|---|---|---|---|---|---|
| 479 | 153.3 | 5.32, 5.49 | 4.91, 5.06 | 7 | 49.0 |
| 404 | 124.2 | 3.37, 3.64 | 2.78, 3.05 | 12 | 33.8 |
| 384 | 111.6 | 3.05, 3.34 | 2.43, 2.72 | 12 | 31.1 |
| 365 | 93.3 | 2.91, 3.22 | 2.28, 2.60 | 12 | 26.9 |

By the rule of the place note (the look point is the animal's middle):

| tick | lookAt | eyes, share of the frame across / down | nose | skin over the water clear, of 1,076 | cut by |
|---|---|---|---|---|---|
| 404 | [-0.96,-1.35,38.63] | 0.75 to 0.83 / 0.32 to 0.46 | 0.90 to 0.93 / 0.33 to 0.42 | 895 | the blade 181; the blade cuts 1 of 8 eye rays |
| 384 | [-1.56,-1.35,39.04] | 0.79 to 0.85 / 0.43 to 0.61 | 0.95 to 0.99 / 0.52 to 0.61 | 948 | the blade 124, the torn planks 4; no eye ray |
| 365 | [-2.14,-1.35,39.44] | 0.76 to 0.83 / 0.53 to 0.72 | 0.95 to 0.98 / 0.69 to 0.78 | 823 | the blade 196, the torn planks 57; no eye ray |

First clear by rays, in the order asked: of the scene 404; of the scene and the carried things 384.

By the rule "eyes" (the look point is the middle between the two eye bumps), named by me on Dec 10:

| tick | lookAt | eyes across / down | nose | skin over the water clear, of 1,076 | cut by |
|---|---|---|---|---|---|
| 404 | [0.01,-1.1,37.94] | 0.51 to 0.56 / 0.47 to 0.55 | 0.62 / 0.40 | 1,076 | nothing |
| 384 | [-0.57,-1.1,38.38] | 0.52 to 0.56 / 0.46 to 0.57 | 0.65 / 0.42 | 1,066 | the lantern 6, the torn planks 4 |
| 365 | [-1.15,-1.1,38.77] | 0.54 to 0.55 / 0.47 to 0.59 | 0.67 / 0.47 | 1,017 | the torn planks 57, the lantern 2 |

With this rule the tip of the tail falls outside the frame at all three ticks; the whole tail lies under the water there. The lantern stands before the root of the tail at all three (the joint lies 0.32 m under the water; the rig's top over it 0.05 m over), so the tool's line "of the scene and the carried things" names no clear tick under this rule, though eyes and nose are clear at each.

## c. The smallest change in my own files that clears the head at 479

- Nothing covers the head at 479 (a), so no change of mine clears more of it.
- What fault alligator-1 sees is the face turned away and the eyes hidden by their own lids. To turn the face to him at 479 I tried, by code, the animal's nose at 16 to 25 m along its line at that tick with today's camera (view-r1.txt, the lines "nose put at"):

| nose at, m along | heads, deg off the way to his eye | skin over the water in the frame and clear, of 1,076 |
|---|---|---|
| 16 to 20 | 21 to 50 | 0 (outside the frame) |
| 21 | 66 | 0 (outside; the torn planks before it) |
| 22 | 94 | 36 (the lantern 392, the torn planks 53) |
| 23 | 118 | 817 (the lantern 163) |
| 24 | 132 | 1,071 |
| 25 | 146 | 1,076 |
| 26.166 (today) | 153 | 1,076 |

- So on this line, from this stop, with this camera, no place of the animal at tick 479 shows its face: where it heads toward him it is outside the frame or behind the planks. The line is `world/layout.json` (not mine); the tick and the look point are `config/showcase.json`, `views.alligator.test` (the engine's to move).
- What is mine and bears on the same fault: the eye in the body's file. Its ball shows 16 of 130 points at best and 7 to 12 from his height; lids wider and the ball prouder on the brow would let his look reach it. That is item 2, a bake on `agent/creatures-bake`, tried first as a trial draw.
- The shine itself (a light sent back to the lantern) is the look's: config/look.json `surfaces.byName.alligator-eye` and the surface code under `src/world/`. I change no line there.

## What I would choose, offered only

Tick 404 with the look point between the eye bumps: the head in the middle of the frame, nothing before it, 2.8 to 3.1 m from the flame, the near eye 12 points wide (about 30 by 12 px). Or 365, where it lies side on to him (93 degrees), as T-F shows the animal, with the torn planks before 57 points of its back.

## Files

- alligator-view-r1.mjs: the tool of Dec 10 with three things more (the animal put at a place on its line; each eye past its own skin; how it rides). frame.mjs: the plain projection.
- view-middle.txt, view-eyes.txt: the tool of Dec 10, both rules, on today's main. view-r1.txt, view-r1.json: the round's run (ticks 404, 384, 365; places 16 to 25 m). view-r1b.txt: how it rides, and the eye from anywhere.
- frame-479.json, ids-count.txt, standins-count.txt; the raw logs build.log.txt, still-base.log.txt, still-standins.log.txt, still-ids.log.txt, compare-view.log.txt.

I opened one picture of my own for this: the film still, beside S02 and T-F by `npm run compare`, unmarked, and two plain cuts of it. No picture with a mark on it was made or opened.
