# The bed beside the causeway against S04 (n4230, n4295 point 2)

hero_second_builder, Dec 11, 2026, 9:50 PM MT. Labels: MEASURED, STATED, UNKNOWN. Nothing here is scored or closed. The row `causeway.bed-beside-the-causeway` reads built since batch 126 (a first pass, unjudged); the deputy's n4295 says the row is right. Nothing was changed: no branch, no file of the repo.

## 1. The trial still

| | |
|---|---|
| head | main `1d92cb6990ce6c7aafde7c5b4488446d7b83b88c` |
| command | `npm run still -- --scene world --view causeway.test --tier film --width 2720 --height 1530 --out out/work/causeway-bed/main-1d92cb699.causeway.test.png` |
| state | the preset causeway at tick 0; the camera of S04 in area 3 |
| size, tier | 2720 by 1530 (S04's file is 2720 by 1530), film, 16 samples |
| time | 1272 s to draw |
| sha256 | c8a16be18738ed07740ef11c5faa326d2adfae8bba1afbcd8363e6004513dd6c |
| the tool's line | "No stand-in piece is in the list the picture is drawn from: it names 322 built models of 317 parts and 11 built sheets of water of 11 parts." |
| written | 5,696,883 B png, 56,438 B json |
| codes | build 0 (`logs/build-1d92cb699.log`), still 0 (`logs/still-main-1d92cb699.log`) |

Files: `stills/main-1d92cb699.causeway.test.png`; `stills/causeway-test.side-by-side.half.jpg` (the build, then S04, each at half size, a plain gap between, no line or mark on either).

## 2. What I saw (a builder's look, no score)

S04: still dark water stands close under the paved way on both sides, from the kerbs out to the frame's edges; the near heads stand with their feet at the water; the far heads and the temple are doubled in it; green scum lies at the heads' feet; water runs down over the steps and falls beside the flight. None of the bed is seen: the water is a mirror.

The build: no water reads anywhere in the frame. Beside the kerbs lie dry lit stone flats (the wings of the head platform) and the near heads' plinths; the steps are dry. None of the bed is seen.

## 3. By code: where the water and the bed are, and what of the bed can come through (MEASURED)

`probes/cast_water.py`, output `probes/cast-water-1d92cb699.txt`: the layout's camera of S04 (p [-0.066, 0.947, 24.553], look_at [-0.03, 0.91, 19.554], vertical field 45.03 degrees), every 8th pixel each way, against the layout's boxes (not the built models: a head's box is larger than the head, and the box of the vines is counted as solid, so the true share of water is a little larger).

- The layout (area 3, basis CHOSEN): the water's top at -1.2; the paved way's top at 0.0, kerbs to 0.25; the wings of the head platform x 1.4..5.0 either side, z 17..20, top 0.0; the bed's box top at -2.2 (the built bed rises at most 0.2 over its foot, so to -2.0), z 4..20.
- First met by the sight of S04's camera: the causeway's water in 0.26 percent of the frame, at z 4.4..7.3, the sight 5.8 to 6.9 degrees over the water. Statues 30.8, steps 13.8, the vines' box 11.7, walls 10.5, plinths 7.5, floor 5.0, platform 3.6 percent; nothing of the layout 16.1.
- The look's own sum for a thing under the swamp's water seen from over it (`src/world/surfaces.ts`, `seenUnder`: exp(-depth / (sightDownUnder * seeIntoM)), `seeIntoM` 0.3): the bed keeps 0.036 of its light at 1.0 m seen straight down, 0.069 at 0.8 m (its highest), and 0.012 along the sight of S04's camera.
- `kit/04-LOOK.md`, What sells the subject, 3: "Where the lantern reaches, the eye sees a hand's depth into it". The bed lies 0.8 to 1.0 m under the top: by the kit's own sentence it is to be gone.
- `kit/sheets/causeway.md` line 644, Rule 3: the water beside the causeway is not walked. So no eye goes under it there.

That the bed's file is drawn through this very sum I have not traced in look's code: UNKNOWN. If it is, no visitor sees the silt, the 14 broken stones or their baked maps from S04's camera, and from the way itself only as a few hundredths of their light straight down over a kerb.

## 4. What stands furthest from S04, largest first

1. The water's height. S04: close under the paved way, filling both sides to the near heads. The layout: 1.2 m under the way, met by 0.26 percent of the frame. The layout's (CHOSEN), the lead's. Not the bed's.
2. The near heads' ground. S04: their feet at the water, water falling beside the flight. The build: dry wings of a platform 3.6 m broad either side, plinths on them. The layout's and the causeway's stone; not mine.
3. The mirror. S04: the far heads, the fallen heads and the temple doubled in still water with mist over it. The build: the water that would carry it is out of sight. look's, once line 1 is met.
4. Water running over the steps and falling beside them: S04 has it, the still has none. Whose it is (the torrents of batch 127?) I do not know: UNKNOWN.
5. Green scum and weed at the heads' feet on the water: S04 has it; out of sight in the build with the water. look's.
6. The bed itself: seen in neither picture. By section 3 nothing built into it can bring causeway.test nearer S04, and what S04 shows in its place is a mirror. I name no mend of the bed, and I began none: the largest lines are not mine, and a change of the bed would be work no visitor sees.
7. The fallen heads: S04's lie half sunk, large, near the way's middle length; the build's stand further off and small in the frame. The causeway's two fallen heads are open with the lead already; touched by nobody here.

## 5. Asked of the deputy

One word: is the water's height against S04 (line 1) the lead's to rule, and is the bed then left as it stands until it is ruled? I hold the bed and change nothing.
