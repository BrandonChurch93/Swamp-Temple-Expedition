# The cool grey patch in the middle of the escape's water: what the mirror shows there (words, nothing built)

Written by the look's builder, Dec 12, 2026, 7:27 AM MT, to the helper's note n4507, point 2. Nothing was built,
drawn or changed for this. Nothing here says how the hall reads.

## The place

The box of the hand-in, where the black oval stood on main: x 0.50 to 0.57, y 0.815 to 0.855 of the picture
(escape.test, preview, 2720 x 1530).

## What the mirror shows there (STATED: worked from world/layout.json and the look file, not run by the engine)

- The eye is the camera of S13: at (0.075, 0.275, -15.086) in the hall of roots, looking in along -z and 14 degrees
  up, 58.84 degrees high. The hall's floor stands at y 0, its far end at z -28.
- The box lies about 6.5 degrees under the horizon and about 2 degrees right of the hall's middle line. Turned over
  at the water, that line rises 0.11 m a metre and meets the hall's far end 12.9 m from the eye at about 0.5 m right
  of the middle and 1.2 to 1.6 m up: inside the doorway "Way on behind the webs" (2.4 m wide, 3.4 m high, its foot
  at y 0), the way to the flooded room. This holds for any height of the water between the floor and the eye
  (UNKNOWN to me by code: the water's own height at tick 900; nothing was run for it).
- So the surface is no stone of the hall: it is the dark of the room behind that doorway. The helper's own measure
  by the engine has it at 23, 22, 18 without the air and 130, 123, 111 with it.
- The light is the lit air before it. The line passes under the two holes in the hall's roof: "Near hole in the
  roof of the hall" 7.3 m from the eye (tint 0.85, 0.98, 1.4) and "Hole in the roof above the webs" 12 m from
  the eye, 0.9 m before the doorway (tint 0.3, 0.34, 0.42, its air 1.4, 1.35, 1.25, its mist times 1.2). Both
  tints hold more blue than red; the hall's soft light is cool too (0.75, 0.9, 1.05). That is the cool grey.
- The same doorway seen straight, over the water (x 0.49 to 0.54, y 0.58 to 0.70), stands at 148, 140, 126 on main
  and in the take alike; its mirror at 137, 125, 105 in the take, 47, 38, 25 on main.

## MEASURED by code at that box (raw: grey-patch-raw.txt)

| | mean | red over blue | light, mean | spread | fine | coarse |
| --- | --- | --- | --- | --- | --- | --- |
| the take 66278f11b | 137, 125, 105 | 1.30 | 125.8 | 21.2 | 1.45 | 19.4 |
| main 71d40e9cc | 47, 38, 25 | 1.84 | 38.7 | 39.4 | 2.95 | 34.3 |
| S13 | 124, 109, 96 | 1.30 | 111.6 | 14.5 | 5.54 | 7.2 |

Light: 0.2126 red + 0.7152 green + 0.0722 blue of the values as stored. Spread: its standard deviation. Fine: the
mean step of the light from a pixel to its neighbour. Coarse: the standard deviation of the means of 16-pixel
blocks.

- S13's colour there is as grey as the take's (red over blue 1.30 in both) and a little darker (124, 109, 96
  beside 137, 125, 105).
- S13 is broken finely where the take is smooth: its fine number is 3.8 times the take's (5.54 beside 1.45). The
  take is one broad smooth patch (coarse 19.4 beside 7.2).
- Said as it is: S13 has other things at that place than the build (churned water, a rolling stone before the
  far end); the box is the same place of the frame, not the same thing.
