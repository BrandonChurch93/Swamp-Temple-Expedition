# The hood lifted in the tin's sheet: note n4439, point 3 (Dec 12, 3:26 AM MT, from the clock)

Nothing here bends a kit sentence or changes what a test proves. Unreviewed; the hands stay 4.

## What changed

- Branch `agent/hands-hood`, head `1a828374703e6119a15e6d333a5a36c95210ac39`, one commit on `agent/hands-tube` 5e23ab77d.
- Bake: `agent/hands-bake` `4c1ae80073264fdb2c815ca685fddbf36c526d1c`, take k177.
- One new layer of the tin's wear in `pipeline/blender/hands/tools.json` (`swatches.tin.wear`, third in the row, after the mottle of zinc, so the streaks, the stains and the rust lie over it): "the hood's drum, lighter": colour 0.7, 0.63, 0.756 (the colour of the bright bare metal on the pressed edges), rough 0.5, 70 to the metre, detail 7, from 0.25, to 0.55, in the band of the lantern's height 0.765 / 0.786 to 0.868 / 0.879 (the hood's shoulder to its top). No other number changed.
- Tracked files the commit changes, six: `public/models/hands/lantern-tin.colour.png`, `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/parts.json`, `src/hands/REPORT.md`, `parts/PARTS.json`.
- The take's own `lantern.glb` is the served file byte for byte (sha256 6b7f4a14b7cef4c4...), so nothing about it is held back this time.

## MEASURED (the phone's preview still, 1360 by 765, the same cuts as before; T-B in its own picture)

| | before (tube's take k171) | after (k177) | T-B |
|---|---|---|---|
| hood, mean of 255 | 57, 54, 53 | 71, 68, 68 | 94, 91, 87 |
| hood's red / T-B's red | 0.61 | 0.76 | 1 |
| hood's light, 10th / 50th / 90th | 36 / 53 / 73 | 39 / 70 / 95 | 61 / 87 / 123 |
| hood's rust: red over blue by more than 12 of 255 | 0.136 | 0.134 | 0.158 |
| hood's rust: by more than 25 | 0.012 | 0.017 | 0.019 |
| hood's orange share (the hue measure) | 0.129 | 0.105 | 0.055 |
| tube, mean | 62, 52, 51 | 62, 52, 51 | 86, 75, 67 (0.72) |
| cap, mean | 58, 57, 54 | 58, 57, 54 | 76, 75, 78 (0.76) |
| tank, mean | 60, 54, 51 | 60, 54, 51 | 78, 74, 68 (0.77) |

- The hood stands at 0.76 of T-B now, among the other three (0.72 to 0.77), no further.
- The hood's own rust share moved by 0.002 down (red over blue), by 0.024 down by the hue measure: the rust itself is as it was; the paler tin between it counts as less orange.
- On the sheet itself (read through the model's own points, the hood's drum, linear): 0.291, 0.238, 0.267 before, 0.376, 0.314, 0.358 after; the tubes, the tank and the cap the same before and after.

## How it was found (takes, all kept on the memory disk)

- k173h: a layer of the bare tin's own colour drawn in by a broad noise: hardly any change. k174h: the same colour over the whole band: the hood's drum at 0.346 on the sheet, too little.
- k176h: the handed-in layer but from 0.1 to 0.4: drawn once, the hood at 73, 70, 70 = 0.78 of T-B: past the other three, so not taken.
- k175h and k177h: from 0.25 to 0.55; the two takes are the same 11 files by sha256; k177h is handed in.
- A fault of mine on the way, mended before any number went out: my first reading of the sheet through the model's points turned a take's sheet top to bottom, which is how the served sheet lies, not the take's. The numbers of the sheet above are read the right way round (checked: the change between two takes lands in the band of the hood's height).

## Checks

- `npx tsc --noEmit` 0; `npm run parts` 0; `npm run parts -- --check` 0; the 38 files of the quick run: 377 cases green, 112 s.
- Disk (rule 10), counted before each bake and each draw: work disk 914 MB before, 904 MB now (line 500); memory disk 2,420 MB before, 2382 MB now (line 2,000): five takes of 8 MB.

## Pictures (unmarked, nothing drawn on them)

- `records/n4439/hood.pair-phone.png`: before | after, the lantern at the phone's size.
- `records/n4439/hood.pair-close.png`: before | after, the hood near.
- `records/n4439/hood.tb-phone.png`: after | T-B, the lantern at the phone's size.
- `records/n4439/hood.tb-close.png`: after | T-B, the hood near.

## Still seen by me in the near pair (not a score)

- The cap's top is one flat dark tone, with no wear on it; T-B's cap is worn.

## Two lines that read against each other (point 4 of the note)

- Note n4439, point 4: "skin and fingers against T-F".
- `kit/06-ASSETS.md`, line 54: `T-F` is the alligator's picture (unit `alligator`); the hands' pictures are `T-A` (the machete) and `T-B` (the lantern), lines 49 and 50.
- The reading I take, by the kit: the skin and the fingers are measured against T-A and T-B, where a hand is in the picture. I open T-F for nothing.
