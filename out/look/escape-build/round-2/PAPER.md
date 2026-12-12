# The Escape, round 2: the daylight brought back under the way in's, the torrents streaked

Builder: escape_light_builder. Round: 2:03 PM to about 2:50 PM MT, Dec 12, 2026. Code: branch `agent/escape-build`, head `f729370aa`, on round 1's `5d9895b68`, cut from main `8f77a8ff6`. Nothing here is a score: a reader scores.

## Why

Round 1 stood near black (mean 34.8 of 255 beside the judged copy's 85.5 and S13's 86.4). The deputy's note n4623: "paler and weaker than the way in, not near black". The lead's mail of 2:08 PM MT: "first bring back what round 1 lost, then close the largest closable fault".

## What was done (numbers of `config/look.json` alone; no code, no test, no view changed)

The hall's row while its flood stands (`inside.risenAirByArea`, area 6), round 1 to round 2, with the way in's number:

- `softTimes` (the share of the thrown-back daylight that stands): 0.1 to 0.62. Way in: the whole, 1.
- `backTimes` (that light in the mist): 0.05 to 0.9. Way in: 1.
- Near hole in the roof of the hall, tint: 0.1, 0.11, 0.13 to 0.84, 0.92, 1.05. Way in: 0.85, 0.98, 1.4.
- Gap high in the right wall, tint: 0.28, 0.26, 0.24 to 5.2, 4.75, 4.15. Way in: 5.6, 5, 4.3. Its glow in the mist: times 0.2 to times 2.59. Way in: 2.6.
- Hole in the roof above the webs, tint: 0.28, 0.29, 0.31 to 0.29, 0.33, 0.4 (way in 0.3, 0.34, 0.42); in the air 1.1, 1.07, 1.02 to 1.39, 1.345, 1.25 (way in 1.4, 1.35, 1.25); times 1.1 to 1.19 (way in 1.2). Its glow still thins below the hole (`spread01` 0.3), so the far doorway under it is seen dark.
- The room's mist: as thick as on the way in (times 1.0), as in round 1.

So every shaft stands under the way in's in each colour and nearer white, as the test holds, but only just under: 1 to 7 parts in a hundred weaker on the stone, save the near hole's blue (a quarter weaker). The thrown-back daylight stands at 62 in a hundred.

The torrents' row (`surfaces.byName.torrent-water`), before to after:

- `grainM` 1.5, 0.05 to 0.4, 0.012: fine streaks down the fall in place of a smooth sheet.
- `darkColour` 0.2, 0.14, 0.08 to 0.1, 0.068, 0.038; `colour` 0.27, 0.185, 0.11 to 0.29, 0.2, 0.11; `secondTint` 1.7, 2.1, 3.0 to 2.1, 2.75, 4.0; `furrow01` 0.55 to 0.65; `reliefM` 0.03 to 0.012; `roughness01` 0.45 to 0.35.
- Each inside what `tests/world/surfaces.test.ts` holds for this row. A paler water (colour 0.5, 0.36, 0.2) and darker streaks were tried and showed more; that test refuses them, so they were not taken.

## What it did not do

- The torrents' shapes are the made file's, a stand-in: two tall folded sheets. Streaks are laid on them; they are not bursting spray. The spray's particles are 11 to 15 mm squares, 2,046 of at most 2,048 in the air; their size and scatter are numbers of `config/showcase.json`, `units.escape.build.torrents`, which is not this builder's.
- The flood's sheet is as it was. `water.risen.foamCover01` was tried at 0.35, 0.4 and 0.5 in a scratch tree: wider flat pale patches, no churn. Not taken.
- No shaft like S13's bright one: the near roof hole stands at the top middle of this frame (measured), and at the way in's strength, which caps it, its glow is faint.

## Measured

- `tsc` exit 0. Build exit 0.
- 66 test files run one at a time at this head, 594 tests, all pass: the 48 of `tests/world` (with `risen-air.test.ts`, 10, and `surfaces.test.ts`, 71), `tests/scenes/hero-escape-torrents.test.ts`, `tests/creatures/spider-table.test.ts`, `tests/core/look-gather.test.ts`, and 15 under `src/` that read the look (with `src/scenes/escape/torrents.test.ts`, 8).
- Six other views at rough, 1360x765, main 8f77a8ff6 against this head: roots.test, spider.test, roots.murals, heart.test, flooded.test, sideroom.test: 0 pixels differing of 1,040,400 in each.
- Brightness (mean of 0 to 255; share under 40; mean of the upper two fifths; mean of the lower third):
  - Judged copy, preview: 86.0; 14.9%; 71.2; 98.8.
  - Round 1, preview: 35.7; 63.4%; 19.1; 49.0.
  - This round, preview: 78.1; 22.8%; 55.3; 99.6.
  - S13: 87.2; 23.1%; 80.1; 88.6.
  - Way in, roots.test, rough: 73.3; 27.1%; 69.3.
  - Escape, this round, rough: 76.5; 24.4%; 54.2.
  (Round 1's paper gave 85.5, 34.8 and 86.4 for the first, second and fourth by another weighting of the three colours; these are all taken one way.)
- The whole frame of the escape is a little brighter than the way in's (76.5 against 73.3): the pale torrents and the flood fill it, lit by the right wall's gap and the carried light. Its upper two fifths, the roof and the walls, are darker (54.2 against 69.3).

## Pictures (unmarked, plain paste)

- `three-escape.test-tick900-preview-1280x720-judged-left-round2-middle-S13-right.png`: the judged copy (agent/perform-report 02b52df09, views-1b9ffa497/escape.test.png), this round, S13.
- `way-in-left-escape-right-rough-1360x765.png`: roots.test (the hall on the way in, main's still, which this head draws pixel for pixel) and escape.test of this head, both at rough.

Command of the round's panel: `npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720` (4 samples, 265 s, pixelSha256 caeefd7eef1810a9...).

## Not checked

- No film-tier draw. No page test and none of the `.mjs` tests were run.
- Whether a reader sees the daylight as weaker than on the way in: the numbers are just under.
- The blocks and the roots: not touched.
