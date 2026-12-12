# The Escape, round 1: darkness, and the roof daylight weaker than on the way in

Builder: escape_light_builder. Round: 1:27 PM to 2:10 PM MT, Dec 12, 2026. Code: branch `agent/escape-build`, head `5d9895b68`, cut from main `8f77a8ff6`. Nothing here is a score: a reader scores.

## What was done

- The table `inside.risenAirByArea` and its reading were carried over from the one try (`agent/escape-light-try` 5cf8d0c55) with new numbers. It is read only while the flood stands in the hall and the eye stands in the hall.
- Every shaft of the hall is weaker and nearer white than on the way in (look file numbers, way in to escape):
  - Near hole in the roof of the hall, on the stone and in the air: 0.85, 0.98, 1.4 to 0.1, 0.11, 0.13.
  - Gap high in the right wall, on the stone: 5.6, 5, 4.3 to 0.28, 0.26, 0.24; its glow in the mist, times 2.6 to times 0.2.
  - Hole in the roof above the webs, on the stone: 0.3, 0.34, 0.42 to 0.28, 0.29, 0.31; in the air: 1.4, 1.35, 1.25 to 1.1, 1.07, 1.02, times 1.2 to times 1.1; its glow thins below the hole (`spread01` 0.3) so that the far doorway under it is seen dark.
- A new optional key of the row, `softTimes` (0 to 1; the parser refuses more than 1): the share of the thrown-back daylight that stands. The hall's is 0.1. Found by taking lights away in a scratch tree: with the shafts off the hall stood as bright as before; with this light off it stood near black.
- No warm light was put at the far doorway. The far shaft is pale.

## Measured

- `tests/world/risen-air.test.ts`: 10 tests pass. One holds, shaft by shaft, that the escape's roof daylight is weaker and paler than the way in's: in the look file, on the cones, and in the air's numbers.
- 66 test files run one at a time, 594 tests, all pass: the 48 of `tests/world`, `tests/scenes/hero-escape-torrents.test.ts`, `tests/creatures/spider-table.test.ts`, `tests/core/look-gather.test.ts`, and 15 under `src/` that read the look. `tsc` exit 0. Build exit 0.
- Six other views at rough, 1360x765, main 8f77a8ff6 against this head: roots.test, spider.test, roots.murals, heart.test, flooded.test, sideroom.test: 0 pixels differing of 1,040,400 in each.
- Brightness (mean of 0 to 255; share under 40; mean of the upper two fifths of the frame):
  - Way in, roots.test, rough: 73.1; 27.9%; 69.0.
  - Escape, this round, rough: 33.0; 67.5%; 17.4.
  - Judged copy, preview: 85.5; 15.4%; 70.9.
  - This round, preview: 34.8; 64.6%; 18.5.
  - S13: 86.4; 23.7%; 79.5.

So this round is darker than S13 by these numbers. S13 has a bright shaft and bright spray in a dark hall; this round has neither yet.

## Pictures (unmarked, plain paste)

- `three-escape.test-tick900-preview-1280x720-judged-left-round1-middle-S13-right.png`: the judged copy (agent/perform-report 02b52df09, views-1b9ffa497/escape.test.png), this round, S13.
- `way-in-left-escape-right-rough-1360x765.png`: roots.test (the hall on the way in) and escape.test, both of this head at rough.

Command of the round's panel: `npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720` (4 samples, 278 s, pixelSha256 750de77f8d21028e...).

## Not checked

- No film-tier draw. No page test (`tests/core/page.test.mjs`, the `.mjs` tests of hands and tools were not run).
- The water, the blocks, the roots: not touched this round.
- The carried light (the lantern) lights the torrents warm and is now the brightest light of the frame: not changed, not asked yet.
