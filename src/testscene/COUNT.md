# The heavy test scene: how many pieces, and why

Phase 0, step 8. The scene is a load test and a stand-in: plain test pieces, placed by seed
(`pieces.ts`). Nothing in this folder ships, and the world's code never imports it (only
`src/main.ts` does, to hand it to the frame interface).

The count is an estimate of what the boardwalk (area 2 of `world/layout.json`) is expected to hold
when a walker stands on it and can turn all the way round. It is the engine builder's estimate, not a
measurement of a built place: the built boardwalk's own count is UNKNOWN until it stands.

## What it was read from

- STATED in `world/inventory.json`, area 2: a deck 1.4 m wide of planks 0.2 to 0.25 m each; 1 fallen
  branch (3 m); 1 loose plank; about 10 bracket fungi; giant trunks "2 near, about 8 more in the fog",
  2.5 to 3 m across at the water; about 6 thick hanging vines; hanging moss, "many strands", 1 to 3 m;
  1 cluster of pale sunken logs; a vine curtain 1.8 x 3.5 m; duckweed and scum; open black water
  about 25 m across.
- STATED in `world/layout.json`, area 2: 21 m of boardwalk from the platform to the break; the deck
  0.5 m over the water; the water at y -1.2 and the bed at y -2.2; fog that ends at 45 m; the sun on
  arrival 15 degrees high, direction to it [0.33, 0.259, -0.908].
- SEEN in the approved picture `S02` (looked at as a whole, unmarked, at half size): two huge mossy
  trunks framing the view left and right, 6 to 8 woody vines draped between them, moss strands hanging
  from the top edge, about 7 planks across the deck laid lengthwise, pale logs in the water on the
  right, far trunks as flat shapes in gold fog, shafts from the upper right, patches of duckweed.

## The arithmetic

`S02` shows a wedge about 70 degrees wide (its camera's vertical field of view is 42.72 degrees at
16:9). A walker can turn all the way round, about five such wedges, but the open water is 25 m across
and the fog ends at 45 m, so what stands round the water is counted about three times the picture's,
not five.

| Kind | Count | How it was reached |
| --- | --- | --- |
| trunk | 30 | 10 in the picture's wedge (2 near, about 8 in the fog), times 3 for the whole round |
| root | 180 | 6 arched roots a trunk on average (10 on the two near trunks, fewer on the far ones) |
| plank | 56 | 21 m of deck in 8 bays of about 2.6 m, 7 lengthwise planks of 0.2 m across the 1.4 m |
| beam | 17 | a cross beam about every 1.3 m of the 21 m |
| post | 18 | a pair of posts at every second beam: 9 pairs |
| vine | 58 | 18 thick hanging vines (about 6 in the picture, times 3) and 40 thin ones for the vine curtain (1.8 m wide, one about every 4.5 cm) |
| drape | 18 | the woody vines draped between trunks: 6 in the picture, times 3 |
| moss | 200 | "many strands": about 65 can be told apart in the picture, times 3 |
| leaves | 220 | canopy clumps of 2 to 3.5 m: enough to roof the 94 x 106 m the shadow of a 15 degree sun crosses, with lanes left open for the shafts |
| log | 5 | the one cluster of pale sunken logs |
| branch | 1 | the fallen branch |
| fungus | 10 | "about 10" |
| **all** | **813** | |

Each kind is drawn in groups of 12 pieces, so a pass of the scene is 75 draw calls (73 groups, the sky
and the water); the triangle count and the draw calls of a whole frame are in `info().scene` and in
every record `npm run budget` writes. A frame's sample is three passes: the water's mirror at half
size, the scene, and the fog with the sun's shafts; the sun's shadow map (4096 x 4096) is drawn once
a frame.

The duckweed and scum are part of the water's surface, not pieces.

## For the light bake (Phase 0, step 14)

`npm run still -- --pieces` writes every placed piece (kind, position, rotation, scale) and the unit
shape of each kind, in words, to `out/work/testscene/pieces.json`.

## Known faults of the stand-in (left as they are)

Found by tools_builder on Dec 2, 2026, and measured by the engine builder from `shapes.ts` and
`pieces.ts` (seed 1936). The frames of this scene are what the checks across machines and the light
bake rest on, so the scene is left as it is drawn; this is the record.

- The vine. `tube()` in `shapes.ts` cuts every ring square to the centre line in the unit shape's own
  space, before the piece's scale. The vine's unit centre line swings 0.5 sideways over a length of 1,
  and the piece is then scaled 0.012 to 0.114 m across and 2.67 to 14.51 m long. A ring cut square to
  that steep line is tilted, and the scale stretches the tilt: MEASURED, a vine's ring is up to 13.96 m
  tall (4.53 m on average) and at most 0.114 m across. What is drawn is still a strip no wider than
  the vine, so the pictures show a thin vine; its rings and its shading normals are wrong.
- The words of `SHAPES.vine` in `pieces.ts` ("radius 0.5 in x and z before scale") describe level
  rings, which is what was meant and not what `tube()` builds. A tool that builds the vine from the
  words gets level rings at most 0.114 m across: the same strip to within the vine's own width.
- The same cause, far smaller: the fallen branch (a ring up to 0.53 m along its 3 m) and, where their
  lines bend, the roots and the draped vines.
- It is in `src/testscene/` only. `tube()` is private to `shapes.ts`; nothing under `src/core/` builds
  a tube or a sweep, and the world never imports this folder (`tests/core/stand-in-stays-out.test.ts`).
  A sweep built for the world later must cut its rings square to the line as it lies after the scale,
  or be scaled evenly.
