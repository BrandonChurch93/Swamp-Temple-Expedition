# The lid's grain finer, its pits small; the wire ring in words (written 5:33 AM MT, Dec 12)

The deputy's note n4476, point 3. In the sheet alone. Not looked at by the deputy when written; no score is mine.

## Heads

- `agent/hands-grain` `19acbdb8e75c4563ea935e6b45c166568f827eb9`: one commit on the flakes' `03cc0b92a` (the third of the three heads of n4476 point 2, which stay as they are).
- Against the flakes: `public/models/hands/rusted-tin.colour.png` (177,209 to 267,218 bytes), `public/models/hands/models.json`, `src/hands/model.json`, `src/hands/parts.json`, `src/hands/REPORT.md`, `parts/PARTS.json` (by `npm run parts`).
- Bake: `agent/hands-bake` `90beb38a` (one commit on `c95b1038`: `tools.json`, +16/-4). Take k188, baked just before that commit from the same numbers; its `lantern.glb` is the served file byte for byte. No bake after the commit.

## What changed (the swatch rust's two layers in tools.json)

- The grain: 1,500 a metre (420 before). The pits: 1,100 a metre (260 before). Colours, roughness, shares and the band as they stood; the old numbers kept in each layer as `was476`.

## MEASURED (phone's preview still 1360 x 765; `grain.txt`)

Before = the flakes' head `03cc0b92a` (`trial-f476`), after = this head's tree (`trial-g188`).

- The lid's box (320,295,405,310): mean 49, 48, 46 to 50, 49, 46; mean step 7.8 to 6.1; the light at the 10th, 50th, 90th of a hundred 25, 48, 68 to 37, 48, 60. T-B's lid (1230,95,1490,140), from the lid's record: mean 59, 58, 61, step 8.9.
- The size of a lump, read as how far the light agrees with itself along a row of the lid (65 dots wide): before, the tie is 0.83 one dot apart, 0.53 at two, 0.25 at three; after, 0.55 at one, 0.17 at two. A lump of three to four dots (about a twenty-fourth of the lid's 85 dots; your eye read a twelfth, where lumps run together) has become one of one to two (about a fiftieth). At the phone's size a dot is the floor.
- T-B's row in `grain.txt` does not compare: its lid carries a broad shade from rim to rim that holds the tie up at every distance.
- All 1,295 dots of the still that changed by more than 6 lie in (306,290,420,314): the lid. The hood under it: the same mean, step and light.
- The step goes down (7.8 to 6.1), away from T-B's 8.9: finer grain is flatter at this size. Named, not settled.

## Checks

tsc rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0, and rc 0 again on the commit; quick set with flame-row, maps and glow-core: 41 files, 411 tests passed (110 s). `src/walk/person-coarse.test.ts` not run alone: the head touches the hands' sheet and records only.

## Pictures (unmarked)

- `grain.pair-phone.png`: the lantern's cut (215,270,506,765), before | after.
- `grain.pair-close.png`: the lid close (285,270,425,410), before | after | T-B (1140,60,1580,500).

## The wire ring, in words (by T-B, read by eye from T-B's lid close; nothing built yet)

- What it is: one loop of round wire lying down flat on the crown of the lid, the kind a finger lifts the lid by. Not the eye at the top of the tall bail, which we have already as `lantern.ring`.
- Its size: about four tenths of the lid's width across (in T-B about 145 of the lid's 353 dots). The wire about a sixtieth of the lid's width thick (about 6 dots), the same dark, rough metal as the lid, no rust.
- Where it sits: on the top of the crown, its middle a tenth of the lid's width to the left of the lid's middle as T-B is seen; it lies nearly flat, so from the front it reads as a flat oval about a fifth as tall as it is wide, its far side lifted a little off the lid.
- How it is held: at its right end a short upright tab of the lid's metal folds over the wire, about a twelfth of the lid's width wide and as tall as the oval.
- How I would build it: a part of its own in the register by the command (`hands.lanternLidRing` or the name you give), a few lines in `tools.py` beside the bail's eye, its numbers in `tools.json` as shares of the lid's width, in the rust swatch under the lid's two layers, marked so no rust lies on it. It changes `lantern.glb` (a new shape), so the served file's bytes change for the first time since the rust; a case in `tests/hands/` that the built file holds it.
- What it costs: one tools bake of 8 MB on the memory disk for each try (2,298 MB free, line 2,000), a trial still each.
