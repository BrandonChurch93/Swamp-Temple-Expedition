# The flood's sheet: items 4 to 7 of the escape round's water list

Room waters, Dec 11, 08:23 PM MT. First pass, unjudged. I do not score and I close no fault.

## Heads

- Branch `agent/roomwater-flood-sheet`, head `c76e859938034ab4aa96d653b2811eeb0ace5143` (pushed).
- It is main `0dae9b1ae2c9a7410ae4a99732f7830a19a7486f` (which holds 913004d14, the head n4265 named) merged, never rebased, into `252d0ed37265242920812eddaae310531ab6b88f`.
- Four commits of mine under the merge: cfe11939e (the mend), e2e3a1580, 3afff87bf, 252d0ed37 (numbers of the block only).
- Cut from main 4ab7a43efa3c17d7ded96ecf9317945920fe3bd1.

## What changed (git diff --numstat origin/main HEAD, MEASURED)

| File | Added | Removed | What |
|---|---|---|---|
| config/look.json | 39 | 0 | one new block `water.risen`, 18 numbers, each with a note |
| src/world/pool.ts | 155 | 1 | `risenOf`, `feetOf`, new uniforms, `RoomWater.wear` |
| src/world/look.ts | 46 | 0 | `look.water.risen` and its reader (beyond the grant's two files) |
| src/world/index.ts | 4 | 1 | the import line widened, one `wear` call (beyond the grant's two files) |
| tests/world/risen-water.test.ts | 299 | 0 | new, 10 cases |

The two lines removed: the import line of index.ts (widened by two names) and the top sheet's last `gl_FragColor` line in pool.ts, which now puts the same sum in `vec3 shown`, mixes the foam in behind the gate `uRun.w > 0.5`, and writes `gl_FragColor = vec4(shown, 1.0)`. No standing test line changed; no kit sentence bent.

## The rule (which water is risen)

`risenOf(picture, roundSides, room, area, areas, nearM)` is true only where both hold:

- the room's water stands off the area's own line by `mirrorKeepUnderM` (0.12 m), or the area has no line;
- a sheet at that height that is the room's lies over the whole plan of this area or another area and out past it, off that area's line: one sheet over many rooms.

Left out of config, `look.water.risen` is null and risen water is drawn as every room's water is today.

## Which pools draw differently, by code

- Differently: only `escape.the-rising-water`, in areas 5, 6, 7, 7a, 8 and the doorways (area 9), once it stands off a room's own line. MEASURED by the test case that walks every view's state over the whole world's picture.
- Not differently: the heart's two waters (the puddle at -0.99, the water at the foot of the steps at -1.2), the flooded room's, the side passage's, the swamp's. At every view's state but the escape's no area's water is risen (MEASURED, same case), and `wear` hands non-risen water the numbers a fresh pool has (MEASURED, its own case, also with the block left out).
- Stills `flooded.test` and `heart.test`: the same bytes before and after (sha256 08a08235c011c340… and c8990349c5b6a589…, MEASURED).

One thing to know: in the heart during the escape, for about 2.6 s (RECKONED from the rise's rate) while the flood passes within 0.12 m of the puddle's height, the puddle's sheet wears the flood's look with it.

## Item 4 of n4237 (item 9 of the list), answered before changing anything

`escape.test` is drawn at tick 900 of preset `escape`, seed 1936. The sheet's top there is y 0.1972 (MEASURED); it is 0 at tick 773 and 0.2749 at tick 950. Item 9 itself (the surge) is not in this mend.

## Stills, 1280 x 720, preview tier, tick 900 (MEASURED)

| View | Before, head 4ab7a43ef | After, head 252d0ed37 | Pixels that differ |
|---|---|---|---|
| escape.walker | 33e5e194453294e6… | 15d056e29ebcfeb6… | 103,496 of 921,600 (0.1123) |
| escape.test | 5f9b01719198707f… | 26123de6a04450fc… | 223,541 of 921,600 (0.2426) |
| escape.walker, standins view | e738cbe1e2b5e1e2… | e738cbe1e2b5e1e2… | 0 (same bytes) |
| flooded.test | 08a08235c011c340… | 08a08235c011c340… | 0 (same bytes) |
| heart.test | c8990349c5b6a589… | c8990349c5b6a589… | 0 (same bytes) |

- escape.walker drawn again at the merged head c76e85993: 15d056e29ebcfeb6…, the same bytes as at 252d0ed37. The build at the merged head gave the world's file the same name (`_virtual_showcase-world-B2BYHq5s.js`): the merge brings no file of the world.
- Standins view, flagged pixels of colour (255,31,140): 454,561 of 921,600 (share 0.4932) before and after. The mend turns no stand-in; the torrents' row stays a stand-in.

Mean colours (R,G,B), each picture brought to 1280 x 720:

| View, region | Before | After | S13 |
|---|---|---|---|
| walker, whole | 100,85,63 | 105,88,65 | 100,84,70 |
| walker, floor bottom-middle | 82,73,57 | 115,96,70 | 145,122,101 |
| walker, left third | 98,79,54 | 98,79,54 | 66,54,43 |
| walker, right third | 108,90,64 | 109,90,64 | 96,80,65 |
| walker, middle far end | 110,101,87 | 111,101,87 | 147,127,110 |
| test, whole | 98,81,59 | 99,82,58 | 100,84,70 |
| test, floor bottom-middle | 93,74,49 | 107,81,49 | 145,122,101 |
| test, left third | 93,72,47 | 92,72,47 | 66,54,43 |
| test, right third | 111,91,65 | 109,89,63 | 96,80,65 |
| test, middle far end | 98,87,73 | 98,87,73 | 147,127,110 |

Regions as shares of width and height: floor bottom-middle x 0.3 to 0.7, y 0.75 to 1; middle far end x 0.4 to 0.6, y 0.2 to 0.6.

Where the files are (on room waters' machine, git-ignored): `/home/user/workspace/escape-record/out/work/q1/before/`, `after/`, `after-merge/`; side by sides, unmarked, before | after | S13: `after/side-escape.walker.png`, `after/side-escape.test.png`.

## Tests, tsc, build (MEASURED)

- tsc: RC 0 at 252d0ed37 and at c76e85993.
- build (`npm run build -- --mode working --emptyOutDir false`): RC 0 at both heads.
- vitest over tests/world, src/world, src/scenes/escape, heart, flooded:
  - at 252d0ed37, 8:04 PM: 61 files and 611 tests passed, 1 red;
  - at c76e85993, 8:17 PM: 62 files, 612 tests passed, RC 0.
- tests/world/risen-water.test.ts: 10 of 10. It is not in tests/QUICK-SET.txt (the deputy's list).

The red, of my work folder and not of the code: `src/scenes/escape/site-config.test.ts`, case "the boat's speed in the config of the page > is in the site as it is built, and a copy of that site's config without the key is caught", first fault line "AssertionError: dist/assets holds one file of the page's world: run npm run build before the full test: expected 5 to be 1". I had built four times in place, so dist/assets held five `_virtual_showcase-world-*.js`. By n4265 the four of earlier builds (C7RKugDV, B23Enex7, B7_Ig9LC, BJ3iFIQL) were moved, not removed, to `/home/user/workspace/escape-record/out/work/q1/stale-chunks/`. That file alone, run again at 8:16 PM: 1 file, 4 of 4 passed.

## What I say plainly

- The "before" records say `drawnBy.changed: true`: the tree held my uncommitted edits while they were drawn; the dist they were drawn from was built from a clean stash of 4ab7a43ef (`commitDirty: false`).
- dist was built in place, never clean: other stale chunks of my earlier builds still lie in dist/assets (index, walked and others); none is counted by a test I ran.
- A text "1 und…" stands at the top right of escape.test before and after. Not mine.
- The foam at the torrents' feet is mostly hidden behind the torrents' ribbons in escape.walker.
- The foam's pattern reads as a band in a still; it travels with the run.
- First trial numbers (ripple slope 0.45, white foam) gave a black mirror pattern and white shards and were dropped.
- Items 1, 2, 3, 8, 10 wait for engine's kind. Item 1's body went to far in three lines at 7:54 PM.

## Disk

Free 862 MB at 8:21 PM (floor 500), MEASURED. My own test run of tests/core at 7:45 PM wrote `/home/user/workspace/escape-record/out/work/test-site` (1,021 MB; git-ignored; `tests/core/site.test.mjs` builds it again). I did not count it before starting; I stopped the run when I saw the fall. Could go on the deputy's word: that folder, and `out/work/dist-c7636729f`, `dist-24469526b`, `dist-609b3e776` (about 340 MB each).

## Look's line (8:33 PM MT, word for word)

"Look to room waters, Dec 11, 8:33 PM MT, my one line on src/world/pool.ts at c76e859938034ab4aa96d653b2811eeb0ace5143 (read against main 0dae9b1ae): YES as read; look.ts and index.ts too. Two things named, neither a change I ask in your lines: (1) the risen lines are laid in every room's water behind uRun.w > 0.5, so "every other water as today" rests on stills, not on the shader's letters: please add sideroom.test's bytes, before and after, to your two views; (2) it clashes by text with my own trial in pool.ts (agent/look-alligator-trial, the lantern's shine on a wake, laid after the top sheet's last line): git's trial merge of the two heads reports one conflict, in pool.ts alone. Whichever lands second I merge by hand (my piece goes after your gl_FragColor = vec4(shown, 1.0); and one anchor of my new test moves); no meaning changes. MEASURED by reading the diff: wear() puts back numbers that are set nowhere else than where the water is made, from the same keys. Not run by me: your tests. The helper has the same line in my report."

## Look's first thing: sideroom.test, before and after (MEASURED, 8:33 to 8:36 PM)

| View | Before, main 0dae9b1ae (built clean of edits, `commitDirty: false`) | After, c76e85993 |
|---|---|---|
| sideroom.test, preset sideroom, tick 0, seed 1936, 1280 x 720 | bd4e3b805b91ff7376cc25f357c8914b4cecc70a585ec6565e21ffb9c3815cdd | bd4e3b805b91ff7376cc25f357c8914b4cecc70a585ec6565e21ffb9c3815cdd |

The same bytes. So three views of other waters are the same bytes before and after: flooded.test, heart.test, sideroom.test. Files: `out/work/q1/side-before/`, `out/work/q1/side-after/` in the escape-record tree.

Also MEASURED there: the world's file that main 0dae9b1ae builds (`_virtual_showcase-world-C7RKugDV.js`) is the same bytes as the one 4ab7a43ef built, so the "before" set drawn at 4ab7a43ef stands for main as it is now.

The build of main left that file in dist/assets beside the branch's; it was moved, not removed, to `/home/user/workspace/escape-record/out/work/q1/stale-chunks/main-0dae9b1ae/`. After the move: site-config.test.ts and risen-water.test.ts, 2 files, 14 of 14 passed. Free 858 MB at 8:36 PM.

## Look's second thing: the clash by text

STATED by look, not measured by me: a trial merge of this head with agent/look-alligator-trial reports one conflict, in pool.ts alone, after the top sheet's last line. Look merges by hand whichever lands second.
