# n4445, point 4: the lid on top of the lantern's hood

Written 4:16 AM MT, Dec 12, 2026, from the clock. Not scored by this unit: the deputy looks and scores.

The deputy's words: "the lid on top of the hood is a flat grey-green; T-B's is near black, rough, with a wire ring."

## What was done

- Branch `agent/hands-lid` 8b40601d4df4ee1be130e50f66ea941230dff44e, one commit on `agent/hands-hood` 1a8283747 (the lantern's chain: rust, tube, hood, lid). It does not hold the skin's branch `agent/hands-knuckle`: both change `src/hands/model.json`, `models.json`, `parts.json`, `REPORT.md` and the register, so the second of the two to land needs a merge by me.
- Bake `fb7e636b` of `agent/hands-bake`, tools take k181.
- `pipeline/blender/hands/tools.json`, `swatches.rust.wear`: two new layers, both held to the lid's height (band01 0.905, 0.914, 1.5, 1.6), so the neck under the lid stays plain: a fine paler grain, colour [0.09, 0.09, 0.0927], rough 0.8, metal 0.3, perMetre 420, detail 3, from 0.5 to 0.6; pits over it, colour [0.012, 0.012, 0.012], rough 0.97, metal 0.1, perMetre 260, detail 4, from 0.46 to 0.56. The lid was already of the swatch rust (colour 0.05): one flat colour, which is why it read flat.
- Two takes were drawn: k178 (grain 0.13, pits from 0.52 to 0.62) read lighter than T-B's lid ([64, 65, 63], step 9.8) and in pale blots; k179 (the numbers above) is the one handed in, baked again from the pushed head as k181.

## MEASURED

Files: `lantern.glb` of take k181 is the served file byte for byte; `rusted-tin.colour.png` alone is new (8,287 to 177,209 bytes); the tin's sheet is take k177's dot for dot.

The phone's preview still of hands.test, 1360 by 765 (`/tmp/next/t445-lidm.py`):

| | mean colour | mean step of light | light 10/50/90 |
|---|---|---|---|
| our lid before (320, 295, 405, 310) | 58, 57, 54 | 1.9 | 51, 56, 63 |
| our lid after | 49, 48, 46 | 7.8 | 25, 48, 68 |
| T-B's lid (1230, 95, 1490, 140 of 2720 by 1530) | 59, 58, 61 | 8.9 | 8, 42, 128 |
| our hood's drum, before and after | 71, 68, 68 | 4.8 | 39, 70, 95 |

Every dot of the still that changed by more than 6 of 255 (1,488 dots) lies in the box (305, 289, 419, 313), the lid: nothing else in the frame moved.

## NOT DONE, said plainly

- The WIRE RING that lies on T-B's lid is not made. It is a shape, not a sheet: a new piece of `lantern.glb`. Read in `tools.py` (lines 365 to 376) after the hand-in: our lantern hangs by a tall wire bail, and `lantern.ring` is drawn as the eye at the bail's top, in the hand; no ring lies on the lid. T-B's ring lies folded flat on its lid. A small flat ring of wire on the lid would be a few lines in `tools.py` and a new `lantern.glb`. An ask if it is wanted.
- The grain is coarser than T-B's: blots of a few dots at the phone's size, where T-B's is a fine cast grain. The rust's sheet is 512 dots on a side.
- The lid still takes a cool cast from the light; the sheet's colour is neutral.

## Seen in the baking: two lines that read against each other

My n4435 answer said the same head baked twice gave the same eleven files (k171t = k172t). Here the same pushed head fb7e636b baked twice (k180, k181) gave two `lantern.glb` files that differ; all other files are the same. On the hands the difference was one tangent number of 164,844, by 0.0001 (records/n4445/SKIN.md). So a bake is not always the same to the last bit in a tangent; the test that compares the record's bytes with the file still holds, since the record is written from the file handed in. k181's file is the served one, so it is the one handed in.

## Checks

On the tree that became 8b40601d4 (run before the commit): tsc rc 0; `npm run parts` rc 0; `npm run parts -- --check` rc 0 (and again on the commit); the quick set, 38 files, 377 tests passed, 112 s. Logs: `out/work/hands/n4445b/`. The "more" things (hooks, disc, idol) handed in again from take k167, commit 06c2db59; `src/hands/things.json` unchanged.

## Disk

Work disk 804 MB (line 500); memory disk 2,352 (line 2,000). Four tools takes of 8 MB each on the memory disk (k178l to k181l). Nothing removed.

## Pictures (unmarked)

- `records/n4445/lid.pair-phone.png`: before | after at the still's own size, cut (215, 250, 506, 440).
- `records/n4445/lid.pair-close.png`: before | after, cut (285, 270, 425, 410), each 560 wide.
- `records/n4445/lid.tb-close.png`: ours after | T-B (1140, 60, 1580, 500), each 560 wide.
- Stills: before `out/work/hands/n4439/trial-k177h.png`, after `out/work/hands/n4425/trial-l179.png` (drawn from take k179, whose files are take k181's byte for byte).
