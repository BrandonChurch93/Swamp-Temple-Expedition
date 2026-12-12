# n4263, point 5: what lies at the slabs, the blotches and the polygons of alligator.test, by rays

Written 8:14 PM MT, Dec 11, 2026 (clock READ) by scenes_near_builder. Nothing drawn, no picture opened.
MEASURED by rays.py (beside this file; results in rays.txt and rays-first.txt): 4,988 rays from the camera of alligator.test (the walker's eyes [0, 0.95, 40.6] looking at [1.3, -1.35, 37.06], 70 degrees wide, 2720x1530), one every 20 px over x 600..2320, y 380..1530, against every triangle of the 340 things of the state of boardwalk.test at tick 479 (main 592a510f8) and the water's plane at y -1.2.
Skinned models (the alligator, the two hands) stand in the pose their file holds: the page's list hands no bones for them. The alligator's head in that pose (teeth x 1504..1783, y 537..616; eyes x 1561..1734, y 510..579) lies inside the box creatures gave (1375..1785 by 429..702), so that pose is the drawn one or near it. The hands' true pose at tick 479 is UNKNOWN to me (hands').
This CORRECTS my answer of 8:03 PM, which left the hands' things out of the sort.

## One line each

- The pale blank slabs across the flank: the machete's blade, hands' (`hands.machete`, material `machete-steel`, colour [0.42, 0.42, 0.4]; a rigid model, so its place is certain). It is met FIRST by the rays at x 1220..1700, y 380..980, 0.50 to 0.86 m from the camera: 19 per cent of the rays of the animal's box and 26 per cent of the strip below it. Not near's, not the water's, not the animal's.
- The flat leaf blotches: the water's own drawing, engine's and look's. In the animal's box the water's sheet is met first by 72 per cent of the rays and the hide lies 0.00 to 0.35 m under it (middle 0.10); nothing of near's lies between sheet and hide. What the sheet draws there: floating leaves (`water.leafLengthM` 0.09, `leafShare01` 0.1) and scum (`scumCover01` 0.2), src/world/afloat.ts. A second candidate right of the box: the walker's right hand (`hands.main`, `walker-skin`), which in its file's pose is met first by 62 per cent of the rays of x 1785..2300, y 429..702: UNKNOWN whether it stands there in the still.
- The loose flat grey and orange polygons low in the middle: two things. (1) Hands': the machete's grip (`tool-grip-wood`), guard (`tool-copper` [0.55, 0.27, 0.16], `tool-brass`) and leather, met first at x 1620..2040, y 860..1440, 0.43 to 0.51 m from the camera. (2) Near's: `boardwalk.snapped-posts-at-the-break`, its grey wood and its break faces (`broken-plank-wood`), met first at x 1620..1780, y 1280..1520, 2.0 to 2.2 m from the camera. Under the water there, 0.76 to 0.88 m down, lie near's sunken boards of `boardwalk.torn-planks-at-the-break` (21 per cent of the water's rays of that zone) on the bed (0.9 to 1.0 m down): with `water.seeIntoM` 0.3 they are most likely lost in the murk (RECKONED).
- Also found: low in the frame the boardwalk's water sheet and the crossing's overlap, both at y -1.2, over z 38 to 40 (1,768 of the 3,519 rays that meet the water). Whether two sheets in one plane disturb the drawing there is the engine's: UNKNOWN.

## The zones, as rays.txt gives them

4988 rays, one every 20 px, over x 600..2320, y 380..1530; 294811 triangles of 44 surfaces in reach

the animal's box as creatures gave it (1375..1785 x 429..702): 294 rays
  met first: WATER: 72%
  met first: hands.machete | machete-steel: 19%
  met first: alligator.big | alligator-hide: 9%
  of the 212 rays that meet the water first (0 where the two sheets overlap), first under it:
    alligator.big | alligator-hide: 48%; frame x 1480..1780, y 520..700; 0.00 to 0.35 m under the surface (middle 0.10)
    crossing.bed-under-the-crossing | silt-floor: 38%; frame x 1380..1760, y 440..560; 0.97 to 1.05 m under the surface (middle 1.00)
    boardwalk.near-trunk-right-of-the-break | swamp-trunk-bark: 12%; frame x 1600..1780, y 440..700; 0.14 to 0.92 m under the surface (middle 0.33)
    boardwalk.reeds | reed: 1%; frame x 1780..1780, y 440..480; 0.02 to 0.14 m under the surface (middle 0.08)
    alligator.big | alligator-teeth: 1%; frame x 1520..1760, y 540..600; 0.17 to 0.19 m under the surface (middle 0.18)

right of that box (1785..2300 x 429..702): 350 rays
  met first: hands.main | walker-skin: 62%
  met first: WATER: 35%
  met first: boardwalk.reeds | reed: 3%
  of the 122 rays that meet the water first (0 where the two sheets overlap), first under it:
    crossing.bed-under-the-crossing | silt-floor: 45%; frame x 1840..1960, y 440..700; 0.98 to 1.04 m under the surface (middle 1.00)
    boardwalk.near-trunk-right-of-the-break | swamp-trunk-bark: 42%; frame x 1800..2280, y 440..700; 0.04 to 0.92 m under the surface (middle 0.49)
    boardwalk.reeds | reed: 13%; frame x 1840..1980, y 460..540; 0.02 to 0.21 m under the surface (middle 0.15)

below that box (1375..1785 x 702..1000): 294 rays
  met first: WATER: 45%
  met first: hands.machete | machete-steel: 26%
  met first: hands.main | walker-skin: 13%
  met first: hands.machete | tool-copper: 7%
  met first: hands.machete | tool-grip-wood: 7%
  met first: alligator.big | alligator-hide: 2%
  met first: hands.machete | tool-brass: 0%
  of the 133 rays that meet the water first (22 where the two sheets overlap), first under it:
    alligator.big | alligator-hide: 65%; frame x 1380..1780, y 720..980; 0.00 to 0.37 m under the surface (middle 0.13)
    crossing.bed-under-the-crossing | silt-floor: 35%; frame x 1380..1780, y 720..980; 0.90 to 0.95 m under the surface (middle 0.92)

left and below, where the body lies under the water (700..1375 x 600..1000): 680 rays
  met first: WATER: 86%
  met first: alligator.big | alligator-hide: 12%
  met first: hands.machete | machete-steel: 2%
  of the 587 rays that meet the water first (0 where the two sheets overlap), first under it:
    crossing.bed-under-the-crossing | silt-floor: 68%; frame x 700..1360, y 600..980; 0.91 to 1.08 m under the surface (middle 0.97)
    alligator.big | alligator-hide: 32%; frame x 980..1360, y 600..980; 0.00 to 0.40 m under the surface (middle 0.08)

low in the middle (1000..1800 x 1000..1530): 1080 rays
  met first: WATER: 89%
  met first: boardwalk.snapped-posts-at-the-break | broken-plank-wood: 4%
  met first: boardwalk.snapped-posts-at-the-break | dock-and-boardwalk-wood: 4%
  met first: hands.machete | tool-copper: 2%
  met first: hands.machete | tool-grip-wood: 2%
  met first: hands.main | walker-skin: 1%
  met first: hands.machete | tool-brass: 0%
  of the 958 rays that meet the water first (925 where the two sheets overlap), first under it:
    crossing.bed-under-the-crossing | silt-floor: 50%; frame x 1000..1720, y 1000..1460; 0.92 to 1.02 m under the surface (middle 1.00)
    boardwalk.torn-planks-at-the-break | dock-and-boardwalk-wood: 21%; frame x 1160..1780, y 1060..1520; 0.76 to 0.88 m under the surface (middle 0.82)
    boardwalk.bed-under-the-boardwalk | silt-floor: 20%; frame x 1000..1780, y 1260..1520; 0.91 to 1.00 m under the surface (middle 0.98)
    alligator.big | alligator-hide: 10%; frame x 1000..1660, y 1000..1180; 0.08 to 0.38 m under the surface (middle 0.24)
