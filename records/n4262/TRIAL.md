# n4262: hands.test before and after the trial of the hands' numbers, MEASURED

Two lines that read against each other: the standing rule "Never change a file under references/, world/, sound/, kit/ or config/" and n4262 "YES to a trial of your numbers, on a branch of your own from main (agent/hands-look-r1), in the rows of config/look.json that name your things alone". Taken as: the later, narrower word allows those rows on that trial branch alone; nothing lands by it.

## The two stills

Both: `npm run build -- --mode working`, then `npm run still -- --scene world --view hands.test` (the after with `--out`), film tier, 16 samples, 2720 by 1530, state preset boardwalk, tick 0, the tree clean (`commitDirty` false), no stand-in piece in the list (329 built models).

| | head | PNG sha256 | bytes | seconds to draw | free disk before, least, after (MB) |
|---|---|---|---|---|---|
| before, `hands.test.before.png` | main `592a510f8156e0c1dd905d5cf06fef96f83c7a19` | `44b374f2ea62d00074b48f64046c8eb847daf5ce95c7bfd803c6e27821022b4c` | 5,548,760 | 951.1 (958 with the load) | 1,302, 1,264, 1,297 |
| after, `hands.test.after.png` | agent/hands-look-r1 `b2106ef4e3c4904fd027b06802a3649d4ec69ae4` | `e34a2ed2b24d459670b5f2bd588be8ca30075e05990784c5bc8f42802a410027` | 5,511,939 | 943.2 (955 with the load) | 1,291, 1,128, 1,286 |

The pair, side by side, unmarked (the before on the left, nothing drawn on either): `hands.test.pair.png`, 5440 by 1530, sha256 `203247db023afd5142d3dc91266303b62422a008a5079df91bdeb311019661b6`, 6,438,102 bytes. The records: `raw/hands.test.before.json`, `raw/hands.test.after.json`. The pictures are not in the repo: they are attached to the mail by name and stand on the builder's machine under out/work/hands/n4259 and n4262.

The count said before the after was drawn: a PNG of about 5.5 MB, a record of 57 KB, about 960 s, free 1,291 MB (floor 500).

## What changed, by code (mean of a patch, 0 to 255, red green blue)

| patch | before | after |
|---|---|---|
| the blade (the pale grey pixels of the before, 27,201 of them) | 187, 179, 175 | 141, 154, 111 |
| the lantern's dome | 43, 36, 27 | 75, 57, 37 |
| the lantern's frame, left post | 102, 87, 74 | 85, 76, 62 |
| the right fist | 77, 54, 37 | 81, 58, 40 |
| the left fist | 82, 59, 42 | 83, 61, 43 |

12.8 % of the pixels differ by more than 4.

A fault of my own numbers, named and not scored: the blade of the after is green (green over red 1.09, over blue 1.39). By code: at metal01 1 the blade's whole colour is what it mirrors, and the look's surround is green (`surround.aboveColour` [0.035, 0.045, 0.025]); my sheetTint adds green (2.55 against 2.4 and 1.95). A second set to try, not drawn: metal01 0.6, roughness01 0.35, sheetTint [1.6, 1.55, 1.3]. The skin's three numbers move the fists by 1 to 4 of 255: little is seen of them at this light.

## The diff (config/look.json on agent/hands-look-r1, b2106ef4e; 222 lines added, 16 taken out)

- machete-steel: sheetTint [1.9, 1.9, 1.85] to [2.4, 2.55, 1.95]; metal01 0.3 to 1; roughness01 0.4 to 0.3.
- walker-skin: reliefM 0.0005 to 0.002; roughness01 0.8 to 0.6; lanternThroughByName.walker-skin.share01 0.3 to 0.1.
- lantern-flame: glow 2 to 6. New rows worn by the unit hands alone through a new `surfaces.wearByUnit.hands`: hands-lantern-tin (a copy of lantern-tin, sheetTint [0.45, 0.55, 0.5]), hands-rusted-tin (a copy of rusted-tin, sheetTint [4, 3, 2.2]), hands-lantern-glass (a copy of lantern-glass, clear01 0.8).
- Sent to look in three lines at 8:14 PM MT; its one line is awaited.

## Who else wears the shared names (the material names in all 575 files under public/models, read by code)

- rusted-tin: sideroom/cans-mug-and-candle-stub.glb, sideroom/raised-slab.glb, sideroom/rusted-lantern-on-its-side.glb (and their rough files); of the hands, lantern.glb.
- lantern-tin: sideroom/cans-mug-and-candle-stub.glb (and its rough file); of the hands, lantern.glb and post-hook.glb. The row of the unit hands is by name, so the post hook of the landing wears hands-lantern-tin too: its iron darkens with the lantern's tin.
- lantern-glass: sideroom/rusted-lantern-on-its-side.glb (and its rough file); of the hands, lantern.glb.
- machete-steel, walker-skin, lantern-flame, tool-brass, tool-copper: the hands' files alone.

## What would part the fingers, smallest first (nothing built)

1. A pose number of mine: a sideways turn of the first bone of the forefinger, the ring finger and the little finger (index_1, ring_1, little_1) of a few degrees about the palm's normal, added in src/hands/rig.ts to the turns `closed` and `hook` of src/hands/skin.json; its number a new key of hands.build in config/showcase.json (the lead's word). No bake, no new file. It changes what rig.test.ts proves of a shut hand: a ruling.
2. A curl by finger in place of the one number `hands.build.gripCurl01` (blade 1, light 1): the little finger shut a little less than the forefinger, so the knuckles stand in a stepped line. The same files, the same ruling.
3. A morph: the hands' files hold none (0 targets): a new bake.
4. The mesh: the clefts between the fingers cut deeper and their tone (`_TONE`) darker in the bake: a new bake by the bake's scripts, an ask.
