# Causeway water, round 1: the water lying beside the way

Written 2:27 PM MST, Dec 12, 2026. Build: branch agent/causeway-water-quality, head cd58f0ebad873b85e1a5df59f230ce3fb1c3bf9e, cut from main 8f77a8ff6e78805de4325f560918f555af3e98d4. Not landed; nothing here is judged. MEASURED = I ran it and saw it; STATED = told to me; UNKNOWN = not known.

BENDS, waiting on the branch: (1) the manager's choice 4, "One level for the whole site", by an added body for the Causeway alone (STATED: Brandon's yes, 1:02 PM; the lead's ruling A, 1:45 PM). (2) src/scenes/causeway/causeway.test.ts line 47: it proved two sheets, it now proves exactly four (STATED: ruling A; the deputy's yes to the lines, n4624).

## Ten lines

1. The fault taken: dry beside the way. Added: two built sheets of water, x 1.4 to 9 each side, z 4 to 20, top 0.03 (src/scenes/causeway/pond.json, draw.ts). The layout's two waters at -1.2 stand as they were. MEASURED.
2. The outside's water (src/world/outside.ts) draws a sheet that stands higher than the open water with a mirror of its own height; the open water's mirror is as before. The pass is made only when such a sheet is in the frustum. MEASURED by the eight views at 0.
3. What lies under the higher water is dimmed and stained by its depth under it (src/world/surfaces.ts, a block added after the old one, which stands byte for byte); the open water seen down through it is darkened the same way.
4. The higher water reads no shore map: with the open water's map the wings a hand under it gathered duckweed over their whole plan.
5. src/world/index.ts: two lines added, 333 and 334 (a comment and outside.setAreas(waterFacts.areas)). surfaces.ts: line 18, 669 to 670, 1408 to 1426, 1722 to 1724 (I had named 1319 to 1324: wrong).
6. The rule's reach in code (upperOf): only a BUILT sheet, flat, every corner in an outside area, more than 0.12 m (look.json, mirrorKeepUnderM) over the open water. Today that is these two sheets alone. The escape's wave is a stand-in and is not taken; handed in built, it would be.
7. Heights 0.00, 0.03, 0.05 drawn (heights/): 0.03 kept. At 0.00 the sheet lies in the wings' own top; 0.05 stands no nearer S04 and lies deeper over a floor the walk can stand on.
8. Tests, one file at a time, all MEASURED green: pond.test.ts 5 (new), tests/world/upper-water.test.ts 5 (new), causeway.test.ts 7, outside 22, surfaces 71, water-drawn 7, index 37, pool 21, hero-waters 10, hollow 3, coat-mirror 4, laid 3, maps 21, rim-cone 5, room-tint 5, thrown 11, wet-floor 5, runs 4, glow-core 10, shore 4, causeway-vines 5, ground-kinds 4, the eight files of causeway/sample (109). tsc green. Not run: the whole npm test, npm run gate, the page tests.
9. Other views: counts.txt. Eight at 0; six of other units not 0. Cost: cost.txt, +14 to +20 % a preview still in the three views that see the water.
10. Not fit to land. Open: (a) the water's edge stands bare at z 20 (x 5 to 9), x 9 and z 4 (x 5.5 to 9): from the crossing it hangs as a slab; (b) the walk does not know this water: a walker can step from the top step onto either wing (MEASURED: feet at x 1.7 to 4.8, z 17 to 19, height 0, counted dry) and stands in 3 cm of it; over the kerbs he cannot go (MEASURED: stopped at x 1.21); (c) over the wings the water is a 3 cm skin and reads as wet stone, where S04 has open water; (d) the two fallen heads were left as they are: each keeps about its upper half over the water, the far standing heads stand in it to the nose; (e) no water runs on the steps yet; (f) weed, wet line and cut vines still follow -1.2.

## Files

- pair/p1.png, pair/p2.png: main and the build at the judged view's own command (causeway.test, preview, 1280x720). Which is which is told to the deputy alone.
- causeway.test-build-beside-S04.png, crossing.test-build-beside-S03.png, gate.test-build-beside-S05.png: the build, then the approved picture.
- *-before-build-*.png: main, the build, the approved picture.
- heights/: causeway.test at the three heights.
- counts.txt, cost.txt.
