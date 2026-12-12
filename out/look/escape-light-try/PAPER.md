# Escape light: one try (the deputy's note n4587)

Written 11:36 AM MT, Dec 12, 2026, by the builder of the escape's light. Not a score: no reader has read these pictures, and a builder scores no unit of its own.

FIRST: one thing waits for the lead's ruling. kit/04-LOOK.md, 3: the escape's light inside is "paler than on the way in". The try's near roof hole is whiter (pale gold-white, as kit/02-SUBJECT.md's table says: "pale gold-white, one shaft thick with spray") and its number is higher than on the way in ([2.4, 2.3, 2.1] against [0.85, 0.98, 1.4]). If "paler" means weaker, the try bends that sentence. No test was changed and none proves anything else than before.

## Where

- Try: branch `agent/escape-light-try`, head `5cf8d0c55acb05aaa6f4e47f6d13508afc4c8527`, cut from main `8b1ba72c31efe30036ff50287d7ea91304e948f3` (5 commits: 4be95a978, 634ccf6d2, a9be70945, 7adb948e3, 5cf8d0c55). Main was not merged into the try.
- Main moved at 11:23 AM MT to `8f77a8ff6` (batches 197 and 198: the hands' lid form taken back, the paper trimmed), after the pairs were drawn. The pairs' main side is 8b1ba72c3. By name the two batches touch none of the try's six files; a dry merge (`git merge-tree`, nothing written) is clean; the rough still of `escape.test` at 8f77a8ff6 is pixel for pixel the rough pair's main side. NOT CHECKED: the film still at 8f77a8ff6, and the try with main merged in.
- The pictures were drawn at 7adb948e3. The head 5cf8d0c55 differs from it by notes of the look file alone (LOG lines; the file with its notes left out is the same, measured by code). Drawn again at 5cf8d0c55 at both tiers: pixel for pixel the same stills (the still's own pixel hash).
- View `escape.test`, tick 900, the view's own camera (S13's), 1360x765. View, camera and tick not changed.

## The pictures (this folder)

- `pair-film-escape.test-tick900-1360x765-p1-left-p2-right.png`: main as it stands and the try, film tier (16 samples).
- `pair-rough-escape.test-tick900-1360x765-p1-left-p2-right.png`: the same pair at the rough tier (1 sample).
- `film-p1.png`, `film-p2.png`, `rough-p1.png`, `rough-p2.png`: the four stills alone.
- `beside-S13/`: the try at the film tier beside S13. This one tells which still is the try: keep it from a reader of the pairs.
- `try-preview-1280.png`: the try's head 5cf8d0c55 drawn once by the command of the judged copy (the deputy's note n4601): `npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720`. Its name tells that it is the try: keep it, too, from a reader of the pairs.
- Which of p1 and p2 is the try is told to the deputy alone, and differs between the two pairs. The pictures carry no word, line or mark, and no text inside the file.

## What changed, in ten lines

1. `config/look.json`: one new table, `inside.risenAirByArea`, with one row, "6" (the hall of roots). 78 lines added, no other line of the file moved.
2. The row is read only while the escape's flood stands in that room: the `risen` word of `src/world/index.ts` that already lays the room's risen water. On the way in nothing of it is read.
3. Near hole in the roof: light on what stands under it [0.85, 0.98, 1.4] to [2.4, 2.3, 2.1]; in the air [2.4, 2.25, 1.95]; its light in the mist 1 time to 2.8 times; cut into rays (one every 0.34 m, 0.2 m wide, haze between them 0.4).
4. Hole in the roof above the webs (the pale column in the far slot): [0.3, 0.34, 0.42] to [0.12, 0.136, 0.168]; in the air [1.4, 1.35, 1.25] to [0.5, 0.48, 0.44]; in the mist 1.2 times to 0.5.
5. Gap high in the right wall: in the mist 2.6 times to 1.6; its light not touched.
6. The room's mist: thin mist 1.3 times, low mist 1.5 times (0.2 on the way in), the light the room throws back into the air 0.6 times and tinted [1.1, 0.95, 0.75].
7. Code: `look.ts` reads and checks the table; `inside.ts` lays a second colour and cut sheet on the named cones; `air.ts` lays eight numbers of the room's pass; `index.ts` two calls. The pass's text is not changed. No shaft's place, way, face or angle is moved. `bounceTimesByArea.6` stays 3.0.
8. Not touched: every model, the falls' sheets, the floor water, the froth, the door, the blocks, the take, the heart cut, the lantern, the loading line, the tick, the frame loop, every check, bar and budget.
9. The numbers were set three times in this one sitting, each from a rough draw beside S13 (4be95a978, 634ccf6d2, a9be70945): the first setting drew the near shaft as a white wall over the far end. Each change is logged in its note (5cf8d0c55).
10. 7adb948e3: `tests/world/low-mist.test.ts` (not changed) failed on the try, since it makes an air with no shafts; mended in `air.ts`. Pixels of `escape.test` are the same before and after the mend at both tiers.

## The frame's cost, before and after (the still's own record, `escape.test`, tick 900, 1360x765)

Both sides drawn at the same time on the same machine (4 cores, software graphics), so the seconds can be set side by side; alone they are of no use.

| Tier | | Main 8b1ba72c3 | Try 7adb948e3 |
|---|---|---|---|
| Film, 16 samples | draw calls | 8,130 | 8,130 |
| | triangles | 89,359,218 | 89,359,218 |
| | seconds of the page's draw | 1,439.5 | 1,453.3 (+1.0%) |
| Rough, 1 sample | draw calls | 510 | 510 |
| | triangles | 1,678,040 | 1,678,040 |
| | seconds of the page's draw | 84.9 | 80.4 |

`npm run budget` measures the heavy test scene only and was not run. The built site (`dist/`) is 16,117 bytes larger (360,646,108 to 360,662,225 at 5cf8d0c55). `npm run hostcheck` was not run.

## Nothing outside the escape draws differently

- By count: six other views at the rough tier, 1360x765, main 8b1ba72c3 against the try a9be70945: `roots.test`, `spider.test`, `roots.murals` (all three in the same hall, on the way in), `heart.test`, `flooded.test`, `sideroom.test`: 0 pixels of 1,040,400 differ in each. Two draws of one head give the same pixels (measured at both tiers).
- By code: `tests/world/risen-air.test.ts` (new, 8 tests): the look with the table and without it differ by the table alone; a room whose water has not risen, and every room with no row, holds number for number what it held; the pass's text is the same.
- NOT CHECKED at the heads after a9be70945: the six other views (7adb948e3 mends the air's making and moves no number; 5cf8d0c55 is notes alone; `escape.test` is pixel for pixel the same at a9be70945, 7adb948e3 and 5cf8d0c55, at both tiers).

## Checks run, one at a time

- `npm run build` at each head drawn: done (free before each of the try's builds, in MB: 9,368; 9,020; 9,021; 7,423; 7,053; after the build of main 10,945; never under 7,000).
- `npx tsc --noEmit -p .` at 5cf8d0c55: 0.
- At 5cf8d0c55, 50 test files, each alone: all of `tests/world/*.test.ts` (48), `tests/scenes/hero-escape-torrents.test.ts`, `tests/creatures/spider-table.test.ts`: 50 passed, 458 tests passed, 0 failed, 0 skipped. Said plainly: at 7adb948e3 the build ran while the first of these files ran; at 5cf8d0c55 all 50 were run again, one at a time, after the build.
- Not run: the whole-world page test, `tests/creatures/live-page.test.mjs`, every other test, `npm run gate`, `npm run determinism`.
- Tests changed by additions only: one new file, 199 lines.

## Not checked

- No reader has read the pair. My own count, which is not a score: mean light, share darker than 40 of 255, share brighter than 215: main film 93.7, 14.4%, 0.6%; try film 95.9, 14.1%, 0.6%; S13 86.4, 23.7%, 1.6%. By this count the try is not darker than main.
- The glow a wet surface mirrors (`air.glowOf`) and the dust specks of the hall still hold the numbers of the way in during the escape.
- The other rooms of the escape (no row), `escape.walker`, the performer's take, the film, 4K, a headset: not drawn.
- Whether the short light at the foot of the left fall is changed: not measured.
