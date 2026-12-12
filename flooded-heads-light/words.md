# The flooded room's soft light by place at the right wall (words with numbers, before any take)

Written by the look's builder, Dec 12, 2026, 6:27 AM MT, to the helper's note n4481, point 4 (ASK 75, the lead's
ruling). Nothing was built, drawn or changed for this. Nothing here says how the room reads; the helper looks and
scores.

## What stands (main 71d40e9cc), read from the look file and src/world

- The room's soft light is one light from all round (`src/world/inside.ts`, line 326): the openings' colour
  [1, 0.9, 0.72] from above and 2.4 times that from below (`inside.bounceBelowTimes`), at 4 x 0.12 = 0.48
  (`lightGroups.openings.strength` x `inside.bounce01`).
- The flooded room is area 7. Its row of `inside.bounceTimesByArea` takes that light times 3.2 inside the room's box
  (x -2.65 to 2.65, y -2.5 to 3.4, z -39.5 to -28.6), eased out over 0.3 m; its roof keeps 0.12 of it
  (`inside.bounceRoofByArea`). The room has no row of `inside.bounceTintByArea`.
- The lines that do it (`src/world/surfaces.ts`, ROOM): for each box, the soft light is taken times
  `mix(times, 1, smoothstep(0, easeM, the way out of the box))`. The loop takes any count of boxes. What the stone
  mirrors is not moved by it; the beam and the carried light are other lights.
- No number today lowers the soft light in a part of a room: a table by place is new.

## MEASURED on stills at hand (flooded.test, preview, 2720 x 1530; raw: measure-raw.txt)

Means of a box as stored. The heads' boxes are those of `flooded-heads-darker/heads-darker.md`; the walls' boxes are
laid by the camera of S09 from world/layout.json (its fit: 30 pixels mean), the same box in both pictures.

| place | main 71d40e9cc | S09 |
| --- | --- | --- |
| near head of the right wall | 84, 72, 54 | 65, 62, 55 |
| lower head of the right wall | 82, 75, 58 | 66, 63, 54 |
| back middle head | 72, 66, 52 | 112, 105, 91 |
| right wall's stone between its two heads | 49, 41, 29 | 111, 100, 89 |
| left wall's stone, the same place mirrored | 28, 25, 19 | 48, 46, 40 |

- The right wall's heads are to come down to about three quarters as stored (84 to 65 in red). Taken back through
  the sRGB curve that is about 0.7 of their light (STATED: the build's tone curve is not undone in this figure).
- The right wall's own stone stands at under half of S09's already. In S09 that wall is lit and its heads are the
  dark things on it; on main the wall is dark and its heads are the pale things on it.
- The heads' colour is warmer than S09's: red over blue 1.56 on main, 1.18 in S09. One number on the soft light
  moves all three shares alike: it brings the red and the green toward S09 and takes the blue under it (about 42
  beside 55). The colour is not mended by this step.

## STATED, worked from the look file's numbers, not run

- On an upright face in the room the soft light gives about 2.6 x [1, 0.9, 0.72] (0.48 x 3.2 x 1.7).
- The carried light (8 x 1.5, colour [1, 0.6, 0.3]) at the near right head, 3.5 m from the eye and seen at a
  slant, gives about 0.3 in red: about a tenth of the soft light. UNKNOWN: whether it burns at flooded.test.
- The beam lands on the water at (1.2, -1.2, -37.0), about 0.8 m short of the lower right head's face.
- So nearly all the light on those two heads is the room's soft light, and lowering it there can bring them down.
  With the carried light a tenth, the soft light times about 0.65 gives 0.7 of the whole.

## The take I would make (not started)

A new table of the look file, `inside.bounceTimesByPlace` (the name is open): a row has a name, the area it lies
in, a box in metres, its times (0 to 1 and over) and the length it eases over, each with its note. A row becomes
one more box in the list the ROOM lines already loop over: no line of the shader is new, only the count of boxes
goes from 4 to 5. An empty table draws letter for letter as today. A row whose box lies outside its area, or with
times under 0, or naming an area of the outside, is a loud failure.

Two boxes are possible. I would draw the first, and I name the second because the ruling's words fit it too:

1. THIN (my first): the strip of air the two heads stand in, proud of the wall: x 1.66 to 2.02, y -1.2 (the
   water's line) to 0.65, z -38.25 to -35.45, eased over 0.03 m. The wall's face stands at x 2.05 and keeps its
   light whole; the back wall's right head ends at x 1.54 and z -38.55, 0.12 m and 0.30 m clear of the box. Said
   plainly: a place this thin picks the two heads (and a part of the lower head's ring, which hangs in it) about as
   a table by part would. If the lead holds that for going round its "no table by part", it is the lead's to say
   before the take.
2. BROAD: the right wall and what stands on it, x 1.66 to 2.65, the same y and z, eased over 0.3 m. The wall's
   stone between the heads goes down with them, from 49, 41, 29, where S09 has 111, 100, 89: further from the
   picture.

Numbers: times 0.65 first; if the stills ask, 0.8 and 0.5 beside it. With it `mossMaskTimes` of the heads' own row
goes back from 2.5 to 2 (n4464, point 2), drawn as a still of its own so that the two changes are not measured as
one.

What it touches beside the heads: the water mirrors the two heads, so their picture in the water darkens with them;
no number of the water changes, and nothing under the water's line lies in the box. The beam stands as it is. The
shaft, the ceiling's pattern and the water's colour are not touched. Nothing of the heart.

## What I would show

- flooded.test at preview: main, the take, S09; an unmarked pair main beside the take and the take beside S09
  (pushed only when the helper asks for the files by name).
- The same boxes as above, measured in each.
- sideroom.test and escape.test from main's build and the take's, pixel for pixel, measured and named.
- The cost of the draw before and after (one more box in the loop of every surface under a roof).

## The measure that would say "light cannot do it"

One still with the row's times at 0 (the soft light gone from the strip): if the two heads still stand over S09's
65 and 66 in red there, the soft light cannot bring them down, and I report that with the figures and stop for the
lead's second way. If they pass under, light can do it and the number is found between.

## Cases (additions only; a new file, its one line in tests/QUICK-SET.txt)

- The row's box lies in area 7 at the right wall and holds the two right wall heads' places read from
  world/layout.json; the three back wall heads' places and the wall's face keep 1.
- By the shader's own line (`roomSoftAt`), a point in the box gets the room's times x the row's times.
- An empty table gives the list of today (4 boxes) and the program's text of today.
- Each broken row fails loudly with its name.
- UNKNOWN until the take: whether a standing line pins the count of boxes the surfaces take. If one does and no
  mend in code leaves it as written, I stop and send one line for each case (n4434).

## Counted, for the take

A build dips the work disk by about 170 MB while it writes (net 0); a preview still of flooded.test takes about
390 s and writes under 10 MB. Free now: work 1,416 MB, memory 2,965 MB.
