# Escape, round 6, light and air (a trial)

Written by the Escape light builder, 7:45 PM MT, Dec 13, 2026. Everything here is MEASURED or READ unless it says SEEN or NOT CHECKED. Nothing is scored: the deputy looks and scores.

Rulings: the lead's QQ3 (the deputy's note n4861), ZZ (n4872), the deputy's n4894, n4919, n4921.

## Sheet's fields (OOO4)

| Field | Value |
| --- | --- |
| Line | agent/escape-build |
| Head | 8e0b8d9b92e6c1e2e4850fb6aa26d662dbbe3733 |
| Cut from main at | 8f77a8ff6 (main now bd5306b05; not joined since) |
| Still 1 | out/look/escape-build/round-6/six-escape.test.png, record six-escape.test.record.json: commit 8e0b8d9b9, view escape.test, tier preview, 1280x720, tick 900, clean tree. sha256 07f20a73c531b07487b87d7070a91d2b7f44e2362a67c4db841511b318b7f101 |
| Still 2 | out/look/escape-build/round-6/six-escape.walker.png, record six-escape.walker.record.json: commit 8e0b8d9b9, view escape.walker, tier preview, 1280x720, tick 900, clean tree. sha256 4d4964ed3cea210ca3151481fa771a860ef0c0bb453ba63dc1e7e23bf2739188 |

Commits ahead of main, newest first, by title:

- 8e0b8d9b9 Escape, round 6, light and air (a trial): the far fog thinned to the way in's, the thrown-back light amber, the gap's cone on the water down for the white patch
- ad17ab80b Escape light: config/look.json set back to round 4's content (4641c9f1a), by the lead's rulings GG2 and GG3
- e5c570da1 Escape, round 5: the far sheet thinned, the gap's shaft through one soft gap, the floor patch down
- 4641c9f1a Escape, round 4, light and air: the hall's risen row, numbers only
- b1619aed2 Test, risen air: the guard of the hall's far end with the water risen; the far shaft's gain 1.19 to 1.198
- b1ed019d6 Look, the hall's risen row: one note's measured numbers set right (words only)
- 6f0f087bf Escape, round 3: the far shaft back in the way in's rays, the torrents torn, their spray round
- 27ab8fb16 Look, water.risen: numbers only, the paving seen through the flood (round 3)
- 5bc404275 Test, risen air: the far shaft keeps the way in's rays (three lines turned)
- 5d9ef161c World, flying: round soft particles, by a row's puffSoft01
- ee3d8abdd World, surfaces: torn water, a cut-out along the flow, by four keys a row may leave out
- f729370aa Escape, round 2: the hall's daylight back up under the way in's, the torrents streaked brown water
- 5d9895b68 Escape, round 1: the hall near black while its flood stands, the roof daylight weaker and paler than on the way in

## What the commit changes

config/look.json, inside.risenAirByArea, row "6" (the hall while its flood stands), numbers and their notes only; no code. tests/world/risen-air.test.ts: one case added, no standing line touched.

| Key | Round 4 | Round 6 | Why |
| --- | --- | --- | --- |
| mistTimes | 4.0 | 1.0 | QQ3 (a): the far end a white curtain. 1 is the least the standing test lets a risen room hold. |
| backTimes | 0.7 | 0.99 | QQ3 (b): the thin air kept warm. The standing test holds it under 1 times the strongest colour. |
| backTint | 1.0, 0.86, 0.66 | 1.0, 0.8, 0.5 | QQ3 (b): amber. No test holds this colour pale. |
| gap, tint (stone, water, foam) | 5.2, 4.6, 4.0 | 2.9, 2.57, 2.24 | ZZ1: the white patch and the blown spot are this cone on the risen water and its foam. |
| gap, airTint | none | 5.2, 4.6, 4.0 | The shaft in the air keeps round 4's colour (n4921: yes). |
| gap, mistTimes | 1.6 | 2.79 | The room's mist fell to a quarter; 2.79 is the most the standing test lets this shaft send into the air. |
| softTimes | 0.25 | 0.25 | ZZ2: kept. |

## Checks at 8e0b8d9b9

- tsc: 0.
- Tests, one file at a time: 68 files, 604 cases, all passed (tests/world/*.test.ts, tests/scenes/hero-escape-torrents.test.ts, tests/creatures/spider-table.test.ts, and the src and look-gather files of the builder's list). tests/world/risen-air.test.ts: 12 of 12.
- Build: rc 0.
- Before each still, by df: memory disk /dev/shm 3,979 MB free; work disk / 4,589 MB, then 4,587 MB free.

## Measures, escape.test, 1280x720 preview (of 255)

| Measure | Main bd5306b05 | Round 4 | Round 6 |
| --- | --- | --- | --- |
| Frame mean | 89.4 | 78.7 | 60.0 |
| Frame, red over blue | 1.62 | 1.68 | 1.90 |
| Frame, px under 40 | 16.0% | 34.4% | 41.4% |
| Far end box, mean | 114.9 | 170.1 | 99.2 |
| Far end box, red over blue | 1.25 | 1.16 | 1.32 |
| Fog box before the far end, mean | 96.9 | 122.5 | 72.9 |
| Column under the far hole below the roots, mean; air beside it | 128.1; 121.9 (1.05 times) | 193.5; 172.4 (1.12) | 120.5; 104.2 (1.16) |
| White patch box on the water, px over 240 | 31.2% | 31.3% | 0% |
| White patch box, px over 220 | 47.7% | 49.1% | 37.7% |
| Spot box at lower right, px over 240 | 1.9% | 2.1% | 1.0% |
| Near hole box, mean | 56.3 | 83.3 | 39.4 |
| Dark blobs on the pool (the foam's flakes) | not counted | 21 | 11 |

escape.walker, 1280x720 preview: frame mean main 90.7, round 4 83.9, round 6 61.6; px under 40: 8.1%, 29.2%, 38.2%; px over 240: 0.007% in all three.

## What is worse, or not mended

- The hall is darker than round 4 in both views (the frame mean falls by about a quarter; four px in ten are under 40).
- The shafts are no warmer: the white-grey light of the far beam and the near hole stands. Each shaft's colour is at the limit of the standing case "weaker and paler than on the way in" (my own, round 1). Warm gold shafts need the lead's ruling on that case; I changed no test.
- No rim light on the hanging roots was added: no existing key lays one.
- The streak on the water under the right torrent is still the brightest thing on the floor (no px over 240; 37.7% of its box over 220). The spot at lower right is halved, not gone.
- The floor is still a mirror: its strength is the water's (water.risen), not mine.
- The dark flakes on the floor stand (the foam, the water builder's by ZZ2); fewer are counted because the mist over them is thinner, not because anything was mended.
- The gap's shaft in the air is thinner than in round 4 (its gain times the room's mist: 2.79 against 6.4).
- The near hole at top centre is darker (39 against 83): it shows no sky; the sky row is not in this commit.

## The tint's and the round's reach (640x360 scratch previews, not on the report line)

- The risen row is worn only while the hall's water has risen (src/world/index.ts, wearRisen; the standing cases of tests/world/risen-air.test.ts hold every other room and this room without risen water number for number).
- roots.test and spider.test, round 6's numbers against the head before them: 0 px differ (drawn). roots.walker, roots.murals, spider.walker: by code only, NOT CHECKED by a draw.
- The tint alone on round 4's numbers: escape.test mean 79.13 to 77.87, px over 240 0.151% to 0.009%; escape.walker 84.59 to 84.40, px over 240 0.007% both.

## The trial sky row (scratch only; not committed; not a sheet panel, by n4894 and n4919)

A row "6" in inside.openSkyByArea fails 6 of 11 standing cases of tests/world/open-sky.test.ts: they take the first row as the heart and hold that an open room has a shaft with no layout opening; the hall's three shafts all have one. No test was changed. Scratch means at 640x360 with the row (the openings' colour 1, 0.9, 0.72 at 0.6; mistTimes 1, mistSky01 0), frame mean, then mean of the px where no part stands, before to after; px over 240 unmoved in all:

| View | Frame mean | Open px mean | Px moved |
| --- | --- | --- | --- |
| escape.test | 60.74 to 61.47 | 37 to 202 | 0.55% |
| roots.test | 71.39 to 71.96 | 41 to 165 | 0.44% |
| roots.walker | 73.55 to 73.60 | 49 to 56 | 0.07% |
| roots.murals | 66.63 to 66.65 | 6 to 203 | 0.01% |
| spider.test | 61.66 to 62.69 | 37 to 188 | 0.66% |
| spider.walker | 59.09 to 59.13 | 55 to 65 | 0.06% |

escape.walker by the row alone: NOT CHECKED. SEEN in the scratch draws: the near hole and the gap in the right wall read as flat pale cut-outs with hard edges.

## NOT CHECKED

- Film tier; any clip; any view but the ones named above.
- The whole test set beyond the 68 files named; no whole-world page test (by rule).
- Main's still here is my own preview draw of main bd5306b05 (ste-main/out/work/h), not the runner's film still on agent/runner-logs.
