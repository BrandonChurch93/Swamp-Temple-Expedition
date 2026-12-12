# n4307: what the two asks to the lead need: the room, the widths, Blender

Hands builder, Dec 11, 2026, Mountain Time from the clock. Nothing removed, nothing fetched, nothing baked.

## 0. A correction of my own finding of 9:58 PM ("too narrow")

Looked at, unmarked, after the count was sent: three crops of the judged still after-2 (`out/work/hands/n4272/hands.test.after2.png`, sha256 ee702ee1…0a99), each at its own size and at phone size, kept under `out/work/hands/n4307/` (`crop-right-*.png`, `crop-lefthand-*.png`, `whole-680.png`).

- What reads, at full size and at phone size: the knuckles' domes, the grooves between the fingers, the cords on the back of the left hand, the fine hair of the wrist and arm.
- What does not read EVEN AT FULL SIZE: the wrinkles over the knuckles, the veins on the back of the hand. No nail faces the eyes.
- So the wrinkles and the veins are too FAINT as well as too fine: by the numbers below a vein is about 11 pixels wide on the still and still is not seen. A vein has relief alone and no tone of its own (`detail.tone` holds no number for a vein), and the swamp's light is flat.
- "Phone size" as I reckon it: the still 1,170 pixels across (a phone upright, its own pixels), 0.43 of the still. STATED; say if yours is another.

## 1. The three folders (MEASURED by `du -sm`, 10:02 PM)

| folder | MB | holds | made by | made again by |
|--|--|--|--|--|
| `/dev/shm/hands-suite/work/test-site` | 1,015 | `dist`, `decoder-dist`, `working-dist` (4:57 AM) | `tests/core/site.test.mjs` (lines 13, 112, 342) | `npm test -- tests/core/site.test.mjs` |
| `/dev/shm/hands-suite/work/test-page` | 678 | `dist` (3:49 AM), `dist-light` (3:55 AM), `built.json` | `tests/core/page.test.mjs` (lines 201, 291) | `npm test -- tests/core/page.test.mjs` |
| `/dev/shm/hands-suite/work/test-hands-route` | 340 | `dist` (7:11 AM) | `tests/hands/route-emulator.test.mjs` (line 48) | `npm test -- tests/hands/route-emulator.test.mjs` |

- How they came there: my whole-suite runs of the morning of Dec 11 ran with `out/work` standing on the memory disk (`/dev/shm/hands-suite/link-out-work`, 2:54 AM). Today `out/work` holds no link and no `test-*` folder (MEASURED): each test builds under `out/work/<name>` on the work disk and gives it back; the ten slow files of 9 PM (the route's emulator among them) ran so, rc 0. Nothing reads the three folders now; nothing in them was written since noon (MEASURED).
- Sum 2,033 MB. Memory disk: 1,568 MB free of 3,979 before; 3,601 MB free after.

## 2. The widths (numbers of `pipeline/blender/hands/proportions.json`, `agent/hands-bake`, the hands' commit 8dafc321)

Every length there is a share of the hand's length, `hands.build.handSizeM`'s third number, 0.18 m (read by code). A mark is a bell `exp(-(x/wide)^2)` (`build.py`, line 198): its width at half its height is 1.665 x wide x 180 mm.

On the still, two reckonings that do not agree, both named:
- by the code (`src/hands/held-up.ts`): the blade's fist is held 0.9 m out and the light's 0.675 m, at a view 43.0 degrees high over 1,530 pixels: 2.2 and 2.9 pixels to a millimetre;
- by eye on the crop: the right fist, 84 mm across by its own numbers (`palm.halfWidth` 0.233 twice, of 180 mm), spans about 280 pixels: 3.3.
Taken as 3 pixels to a millimetre on the still, give or take a third, and 1.3 at phone size. STATED, not counted by code.

| number | today | I would set | mm today | mm after | px on the still | px at phone size |
|--|--|--|--|--|--|--|
| `detail.knuckleWrinkle.wide` | 0.0045 | 0.007 | 1.3 | 2.1 | 4 to 6 | 1.7 to 2.7 |
| `detail.knuckleWrinkle.gap` | 0.0105 | 0.016 | 1.9 | 2.9 | 6 to 9 | 2.5 to 3.7 |
| `detail.knuckleWrinkle.count` | 5 | 3 | (a run of 9.5 mm) | (8.7 mm) | | |
| `detail.knuckleWrinkle.depth` | 0.0045 | 0.007 | 0.8 deep | 1.3 deep | | |
| `detail.knuckleWrinkle.crease01` | 0.45 | 0.7 | (share of the crease's tone 0.38: 17 % darker) | (27 % darker) | | |
| `detail.handVein.wide` | 0.012 | 0.016 | 3.6 | 4.8 | 11 to 14 | 4.7 to 6.2 |
| `detail.handVein.height` | 0.008 | 0.012 | 1.4 high | 2.2 high | | |

- Not changed: `detail.flexCrease` (0.008, 2.4 mm) and `detail.palmCrease` (0.012, 3.6 mm): they lie inside the fist and the palm, which the judged view does not show. `detail.tone.crease` stays 0.38.
- Against n2100: these are fewer, wider, deeper wrinkles and a darker share of them, not one dark stroke; but from near they are plainer than today. That is the ruling asked.
- What numbers alone cannot do: give a vein a tone. A number for it (`detail.tone.vein`) and three lines of `build.py` that read it would be a change of the bake's script: named here, not asked now. Without it the veins' gain from height alone is UNKNOWN before a pair is drawn.
- These are a builder's starting numbers. One bake, one pair of stills, the deputy looks.

## 3. Blender 4.5.17

- From: the Blender Foundation's release folder, `release/Blender4.5/blender-4.5.17-linux-x64.tar.xz`, at download.blender.org or one of the mirrors its list names (https://mirror.blender.org); 377,826,816 bytes, STATED by the mirrors' lists. No server tried since the 403 of a size question earlier today.
- To: `/dev/shm/blender-4.5.17`, unpacked as it streams, so the packed file is never stored. About 1.3 GB unpacked (STATED from memory, UNKNOWN by measure; measured as it lands, stopped if it passes 1,600 MB).
- The bake's tree: `agent/hands-bake` whole is 1,034 MB (MEASURED, `git ls-tree -l`): it stands sparse on the memory disk, the bake's folder (0.5 MB) with what its scripts read: reckoned under 50 MB, UNKNOWN exactly.
- A take's files: 16.2 MB in `public/models/hands` today; its working files UNKNOWN; its seconds UNKNOWN.

| | work disk free MB | memory disk free MB |
|--|--|--|
| now (MEASURED) | 1,231 | 1,568 |
| the three folders gone | 1,231 | 3,601 |
| Blender unpacked | 1,231 | about 2,300 |
| the bake's sparse tree and one take | 1,231 | about 2,200 |
| the hand-in's files in the main tree | about 1,215 | about 2,200 |
| one still while it draws (dip of 170) | about 1,045 | about 2,200 |

Memory: 7,957 MB, 4,780 MB free at 9:56 PM; what stands on the memory disk is taken from it: about 1,800 MB stand there after, against 2,411 today.
