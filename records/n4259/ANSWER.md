# n4259: the blade, the hands and the lantern in walk's film still, by code

Read on main `592a510f8156e0c1dd905d5cf06fef96f83c7a19` (tree `e48484f7f877d02970a3d11c00389f6947318a31`), Dec 11, 2026, 7:50 to 7:55 PM MT (the clock). Every figure below is MEASURED by code from the files named (the sheets' pixels read as numbers, no picture opened by eye); every mend is a number to try, NOT measured: nothing was built and nothing drawn for this answer.

Two lines of n4259 that read against each other: "Still stopped: ... any film render" and "One film still is owed ... hands.test on main, drawn on your machine". Taken as: one still picture at the film tier is asked (`npm run still`), the film itself (`npm run film`) stays stopped.

How a surface with a maker's sheet gets its colour (src/world/surfaces.ts, line 884): the sheet's pixel times the row's `sheetTint` of `surfaces.byName` in config/look.json. The row's `colour` and `darkColour` are not read where a sheet lies. `metal01` goes to the material's metalness (line 1609); a metal mirrors `surround` of the look file: strength 4 times aboveColour [0.035, 0.045, 0.025], a dark surround.

## 1. The blade: "pale lilac, no steel shine", "texture streaked along the blade"

- File: public/models/hands/machete-steel.colour.png (my bake, 1024 px; 31 % of the sheet is used). The used part's mean in linear light is [0.227, 0.214, 0.282]: blue is 1.25 times red. Its 90th hundredth is [0.687, 0.631, 0.799]. The bake's own base colour in machete.glb is [0.155, 0.149, 0.220].
- Row `surfaces.byName.machete-steel` of config/look.json: sheetTint [1.9, 1.9, 1.85], metal01 0.3, roughness01 0.4.
- So: the mean on the blade is [0.43, 0.41, 0.52] and the bright end goes over 1: pale, and lilac by the sheet's blue. With metal01 0.3, seven tenths of it is a matt paint; the mirrored part shows a dark surround: no shine.
- The streaks are the sheet's own wear: its mean step from pixel to pixel is 0.0045 along x and 0.0024 along y (1.9 times), and its spread over its mean is 0.81.
- Smallest mend, the look's row (config/, not mine to change): sheetTint [1.9, 1.9, 1.85] to [2.4, 2.55, 1.95] (the mean becomes a grey of 0.55, a steel's own, the blue cancelled); metal01 0.3 to 1; roughness01 0.4 to 0.3. The streaks: a new bake of the sheet with weaker wear (mine, by the bake's scripts: an ask), or left.

## 2. The hands: "waxy even skin", "left fingers barely part", "right fingertips are blobs"

- Row `surfaces.byName.walker-skin`: roughness01 0.8 (one number over the whole skin), reliefM 0.0005 (the height sheet's whole depth is half a millimetre), grainM [0.006, 0.006], sheetTint [0.62, 0.6, 0.58], through01 0.04. Row `surfaces.lanternThroughByName.walker-skin.share01` 0.3: three tenths of the carried light comes through the thin parts.
- The sheet public/models/hands/walker-skin.colour.png (my bake, 2048 px, made by rule): the used part's mean is [0.233, 0.156, 0.132]; red runs only from 0.171 (10th hundredth) to 0.309 (90th); spread over mean 0.28. An even sheet.
- The film tier draws hands.build.models (hand-right.glb, hand-left.glb: 75,120 triangles each, no normal map in the file; only the .rough files hold one).
- Smallest mend, the look's rows: reliefM 0.0005 to 0.002; lanternThroughByName share01 0.3 to 0.1; roughness01 0.8 to 0.6. The sheet's evenness is the bake's (knuckles, nails, veins by rule): a new bake is an ask.
- The fingers: both hands are shut whole in that still: `hands.build.gripCurl01` of config/showcase.json is blade 1, light 1, with the turns `closed` and `hook` of src/hands/skin.json. A fist's fingers lie side by side; no number of mine parts them short of opening the fist. Whether the "blobs" are the tips of the mesh or the sun's shadow texels on them (point 3) is UNKNOWN until a still is drawn with that shadow off.

## 3. The lantern: "dark dome on pale loops, not a lamp", "stair-stepped pixels on dome and handle", "smeared bands" on the wire

- The dome wears `rusted-tin` (lantern.glb: y from -0.095 to -0.010 m, radius 0.038 m, 1,008 triangles). Its sheet rusted-tin.colour.png has a mean of [0.030, 0.028, 0.027]; the row's sheetTint is [1, 1, 1]: near black.
- The frame, the wires and the handle wear `lantern-tin` (57,260 triangles). Its sheet's used part has a mean of [0.283, 0.233, 0.262] and a 90th hundredth of [0.552, 0.491, 0.591]; sheetTint [1, 1, 1], metal01 0.6: pale, a little pink-lilac.
- "Not a lamp": the glass row has clear01 0.94 (6 % of it is seen); the flame's shape is 1.5 cm wide with glow 2.
- Smallest mend, the look's rows: lantern-tin sheetTint to [0.45, 0.55, 0.5] (a dark tin); rusted-tin sheetTint to [4, 3, 2.2] (a rust of about 0.1); lantern-flame glow 2 to 6; lantern-glass clear01 0.94 to 0.8.

### What draws the stair-stepped edge at the film tier, 16 samples

The sun's shadow map on the carried things, by code:

- src/world/outside.ts, dressModel (lines 1226 to 1268): every mesh of a built model "casts and takes the sun's shadow" (`castShadow`, `receiveShadow` true): the hands, the blade and the lantern too.
- There is one map for the whole outside (src/world/index.ts, line 317: the box of areas 1, 2, 2a, 3 and 4 of world/layout.json: 42 m by 93.2 m by 22.2 m). `shadow.mapSize` 4096, `shadow.marginM` 6: the sun's frame is 83.3 m by 59.8 m, so a texel is 2.0 cm by 1.5 cm (sunFrame, outside.ts line 729, worked with the layout's sun on arrival [0.33, 0.259, -0.908]).
- At 0.5 m from the eye one pixel of a still of 2720 by 1530 at 70 degrees is 0.46 mm: a texel of the map is 30 to 45 pixels wide on the lantern.
- `shadow.normalBias` 0.12: the place the map is asked at is pushed 12 cm along the surface's normal: more than three times the dome's radius (3.8 cm) and 34 times the wire's width (3.52 mm). So the dome, the handle and the wire take the shade of places up to 12 cm away from them, in blocks of a texel: steps on the round shapes, bands on the wire.
- The map is drawn once a frame (outside.ts, castShadows, line 1429); the 16 samples move the camera inside the pixel (src/core/renderer.ts, line 1007) and not the map. The outlines are smoothed; the map's steps are not. The filter is PCFShadowMap (renderer.ts, line 557): one texel soft.
- Smallest mend (src/world, the look's and the engine's, not mine): the carried things take no shade from the map (receiveShadow false for the guest's meshes), or a `normalBias` of their own of a few millimetres. UNKNOWN until one still is drawn that way.

## The slow files

Last run: the light gate of n4220 on main `2f62d0b37` (batch 136), ten files rc 0, 1,785 s (records/n4220/TABLE.md). Main now stands at `592a510f8` (batch 137 and three commits of records); nothing of mine has run on it. They wait for the head named after batch 138.

## The count for the film still of hands.test

- Command: `npm run build -- --mode working` once (the tool draws dist only where it was built from the head), then `npm run still -- --scene world --view hands.test` (film tier, 16 samples, 2720 by 1530; state: preset boardwalk, tick 0).
- Megabytes written: the PNG, about 6 to 8 MB (the same view at the preview tier on Dec 8 is 5,972,850 bytes), its record about 8 KB; dist is rewritten in place (342 MB now); the browser's own scratch dips the disk by about 500 MB on the way and gives it back.
- Free disk now 1,302 MB; the least expected about 800 MB; after it about 1,295 MB. The floor of 500 MB stands.
- Seconds: the same view at the preview tier (4 samples) took 264 s on this machine on Dec 8; at 16 samples about 1,000 s, by walk's 900 to 2,300 s it may be more. Build 12 s.
