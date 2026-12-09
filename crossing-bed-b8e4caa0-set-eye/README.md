# Proof pair for `crossing.bed-under-the-crossing` from a set eye (notes n3364, n3371)

On a branch that is never merged. Made by `scenes_near_builder` on its own machine (4 cores, boot id `b1a1429c`), Dec 9, 2026; written at clock read 01:02:09 MT. The draw started 01:00:12 AM MT and its two stills ended 01:00:25 and 01:00:35 AM MT (`draw.status`, the draw's own file). 3,753 MB were free before and after.

**A set eye, not a judged view.** No view row was added and no tracked file was changed: `git status` in the tree was empty before and after (but for the untracked link `node_modules`), and both records say commit `b8e4caa0a82e06e189c0beeb4a4744b0420e882e`, `commitDirty` false. Nothing here is offered to Brandon as a view. The bed's row stays as it is; I change no row.

## The pair

- `bed-b8e4caa0-seteye-a-standins.png` with its `.json`: the kit's stand-ins view.
- `bed-b8e4caa0-seteye-a-ids.png` with its `.json`: the kit's ids view.
- Both by `npm run still -- --scene world --take out/work/walk/bedeye-near-a.inner.json --frame 345 --diagnostic <standins | ids> --tier preview --width 1280 --height 720 --out out/work/proof/bed-b8e4caa0-seteye-a-<view>.png` (`bedpair.sh`), in my tree at `b8e4caa0` with the page built from that head by its four. PNG, 1280 by 720, unmarked; neither was opened as a picture. The records say: one frame of a take, index 345, tick 690, 584 inputs of 584 handled, preset `crossing`, seed 1936.

## The eye

- Where it stands: [-0.600, -1.600, 33.000] in the world, in metres (the walk's own report, `bedeye-near-a.list.report.json`): on the second point of the layout's own path through the crossing ([-0.6, -2.2, 33.0], "Wade"), 0.6 m over his feet, which stand at y -2.2 (the top of the layout's bed), and 0.39 m under the water sheet (y -1.21). MEASURED from the bed's model: within 0.75 m of that place its surface lies at y -2.223 to -2.168, so the eye is 0.57 to 0.62 m over it.
- Where it looks: toward smaller z (heading 0), 40 degrees down, along the bed; the capture's field of view (`formats.captureFovDegrees`, 70).
- How it is placed: the still tool has no flag that sets an eye, so the eye is the walker's own in a scratch take made for this proof alone, hero's way (`agent/hero-proof` 53c84c9f). `bedeye-near-a.list.json` (written by `bedeye_list.py`): from the preset `crossing` he waits half a second, walks to [-0.6, 33.0], turns to heading 0 and lowers his head in 40 ticks to 0.6 m over his feet, then holds it 80 ticks. Played by `npm run walk -- --inputs`: ended in `crossing.water` at [-0.600, -2.200, 33.000] after 705 ticks, 0 set-backs, 0 refused. `bedeye-near-a.inner.json` is the take of that play (its preset, seed, inputs and frames, as the still tool loads them).
- It is not his view: a walker who stands upright there has his eyes over the water, and from the crossing's judged view the stand-in water covers the bed (my first pair on this branch, folder `crossing-bed-b8e4caa0/`: the bed 0 px).

## Counted (MEASURED by `bedcount.py`, with no picture opened; its output is `count.json`)

- The bed's own px in the ids view (the colour of its name, 217 145 84): 921,600 of 921,600. The ids view holds that one colour alone.
- Flagged px in the stand-ins view (the mark 1.0 0.12 0.55 at any share of light): 0 in the whole frame; 0 among the bed's px.
- The stand-ins view holds one colour: the built grey (77 77 77) on all 921,600 px.
- The bed is not among the 15 stand-in parts either record lists (`crossing.swamp-water-crossing` is).
- Said plainly: the frame holds nothing but the bed, so this pair shows no other part beside it. Only this one draw was made.

## sha256

- `bed-b8e4caa0-seteye-a-standins.png`: `68b805a9cc4ff5564f364f11d091647fd91221122da9be013b0c2189bc89f360`
- `bed-b8e4caa0-seteye-a-standins.json`: `de1dfb9661003fdb2d926122620afa509611c1553746bd391d56acc6edd5ed44`
- `bed-b8e4caa0-seteye-a-ids.png`: `d609442384c85208e939c4d56bb09a74c982d7c0c35489ff5688798dd88eb2ea`
- `bed-b8e4caa0-seteye-a-ids.json`: `f43fcc0b9cf9840961e21fdf018285f9d53e61e9def0aca900476e7eb573a451`
- `bedeye-near-a.list.json`: `b9f1e00d2e7e637e12cf40eebab04c6ee78b0450a4b79291948ea2b673c5cc33`
- `bedeye-near-a.inner.json`: `5a8994d70ba19f0e304345715da987e6c2d90a096047d5e43069b99cf88ceefe`
- `bedeye-near-a.list.report.json`: `f0e156616d7ae13da757a98320147c6c116fabd2c5aaab863196f0e01d5b0ecf`
- `count.json`: `3ed8a52f8fd73e1830406a2e50f7ad459804f91a5a3c69da00fe149c0054be8b`
- `bedcount.py`: `49405fd316f4aa13bb9950d5d0f81964e3c61fe90548111be560728d240ae5b9`
- `bedeye_list.py`: `7b469cf57edbdd570ee386aa4290c2a68bb76bd7ab68e7dd41034628d83a01b3`
- `bedpair.sh`: `d1504de76351bb1f83067e4f1af2b65cccda4a11b28f37b4f2a00d7ffdadff35`
- `draw.status`: `d6437a80e31ddc7287fb9a5087ca247bce41a7c6260fa4399b9165f82e6d7748`
