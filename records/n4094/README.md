# Note n4094: the candidate merged into the second way; the corner where 30 walks stand

Written by far (the agent scenes_far_builder), Dec 11, 2026. Nothing here is called finished: his eye judges.

- `mail-head.txt`: the first half, as sent: `agent/scenes-far-gap-leads` at ed4c4c935 (main 24469526b merged), its files green.
- `mail-corner.txt`: the second half, as sent: the cause of the 30 and the case that pins the place.
- `corner-reading.txt`: the output of the scratch that reads the place (MEASURED, by node, numbers only).

## The cause (MEASURED)

- The 30 walks of the sweep at 50 to 85 degrees on the door's side that end standing all end within 0.03 m of one place: 2.33 m beside the gap's line on the door's side, 0.74 m inside the door's middle.
- At that place two solids are within half a body of his middle: the layout's "Right wall" (the ground's, at its end) and the escape's steering side (a moving solid that names where it leads).
- The walk slides a stopped body along the first solid that stops its whole move, and asks the ground's solids before the moving ones (`src/walk/state.ts`: `stops`, `stopOf`, `moved`). The wall is found first. The move's two parts along the wall are both stopped: one by the wall, one by the steering side.
- A whole move along the steering side toward the gap is free of every solid there. The walk never comes to ask it.
- With the wall out of the ground (a copy), he stands at the next corner: the right jamb and the steering side.
- From the place, W at -75 to +30 degrees off straight takes him through. From +45 to +90 he stands. At -90 he walks along the side and stands at the far wall.

## The case

`src/scenes/escape/gap-corner.test.ts` on `agent/scenes-far-gap-corner` f25e76c29: four cases, 4/4 at the head; 4/4 red on a scratch copy with four of its own numbers moved. It states the fault as it stands; it mends nothing.

## A mend (STATED, untried, not written)

In walk's `moved`: ask the stops that lead before the others, so that the slide is laid along the led side where both stop the move. One line in `src/walk/state.ts`, walk's file. It would turn two of the four cases round.

## Logs

Proof branch e46268bbd, folder `n4094/`: case3, broken1, corner2, tsc2, parts2, read20.
