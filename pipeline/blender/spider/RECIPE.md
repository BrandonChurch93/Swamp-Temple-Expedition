# The built body of the spider: how it is made again

Written Dec 4, 2026, by `creatures_builder`, and on Dec 5, 2026, for the take of `f5faec49` (the legs' take 3 toward the sheet under the fur's take 7 with the tone's take 2, and the thinner file beside it, on the leg lengths 3.0 / 0.9 / 0.85; it holds the takes before it: `b4d5fc32`, `b5765db8`, `6a8d3101`, `14bf17c9`, `4783a5e4`, `2c0565dc`, `ea21f292`, `e915965d`, `df4878e6` and `6bf1031e`). `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/creatures-bake`, which is never merged into `main`:

- branch `agent/creatures-bake`, commit `f5faec49`: the legs' take 3 toward the sheet (each leg stout from the thigh down and standing as an arch: `shinBow01` 0.2 for 0.12, `footLong01` 0.4 for 0.32, `footSteepDeg` 70 for 62, `shin01` and `foot01` stouter with a thin tip of the foot, the hair's `wideRadii` 0.085 for 0.07 and `leanDeg` 83 for 79, on the legs' take 2, which tapered each leg from a heavy thigh to a small foot under shorter bristles: `a6c560fc`, `b4d5fc32`, `f5faec49`; the bones, the joints and the leg lengths stand where they stood), laid on the lead's note n2940 of Dec 5, 2026, 6:01 AM MT, point 5; with it, as in the take of `b5765db8`: the fur's take 7 (28,610 finer hairs here, 28,041 there) that lie along the legs, the body and the feelers, down to the feet, about one in eight of them a guard hair 1.5 times as long, none whose root or tip would stand more than 0.006 m under the floor at the stand: `ae581217`, `e99944b4`, `86c4d6ba`; one bristle fewer in each round of a leg than the take of `86c4d6ba`, 18 for 19, so that the file stays under the config's `repo.hostedFileMaxMb`: `b5765db8`), the tone a point, its take 2 (`_TONE`: the skin, the legs, the feelers and the jaws dark, each hair dark at its root and paler at its tip, the fangs and the eyes as they are: `99a3ffa4`, `aa3e125d`), and the thinner coat by the flag `--thin` (8,041 broader hairs over the same skin and skeleton here, 7,881 in the take of `b5765db8`: `ba45fbd5`); laid on the lead's note n2900 of Dec 5, 2026, 12:43 AM MT, points 3 to 5. Under them, as before: the leg lengths of the config (`creatures.spider.build` `legSpanM` 3.0, `upperLegM` 0.9, `lowerLegM` 0.85; the lead's note n2710 of Dec 4, 2026, 9:57 PM MT), the legs thicker to a blunt foot (`a8e47dc1`), fur in the skin itself, 14,620 hairs on the legs, the body and the feelers (`4783a5e4`, `14bf17c9`), about one in eight of them a guard hair 2.2 times as long (`6a8d3101`: the fur's take 3, which the takes named above replace); before those, the legs thinner with a swell at each joint and a blunt foot (`2ace9d8b`), the fang holders smaller and the feelers thinner (`df4878e6`), the fore body broader and carried lower, the feelers short thick limbs held forward and the hind body rounder (`e915965d`), the feelers of three parts, jointed like short legs (`ea21f292`), the hind body larger and higher (`2c0565dc`); the body hangs under the layout's stand by `creatures.spider.build.standLowerM`
- `pipeline/blender/spider/build.py`: the script
- `pipeline/blender/spider/proportions.json`: every shape number the script uses, each the build's starting number
- `pipeline/blender/spider/record.py` (no `bpy`): writes the record of the skeleton that the page reads, as it stands since commit `5107aef6` of the same branch (it names the tone, and with `--thin` the thinner file's bytes and the tiers that draw it, read from `config/showcase.json`)

## What it reads

`config/showcase.json` (the unit, the path of the layout, `creatures.spider`) and `world/layout.json` (the solid of the spider and the floor of its hall). The script reads no generated picture. The shares of the shape were set by eye beside the spider's sheet (`T-E`, as `keys` names it) and the picture S08 and stand in `proportions.json`, each said to be so.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/), unpacked under `.tools/`. On the bake branch at `f5faec49` (`record.py` as at `5107aef6`; it reads what the build wrote and runs no Blender):

```
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/spider/build.py -- --out <folder>
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/spider/build.py -- --out <thin folder> --thin
python3 pipeline/blender/spider/record.py <thin folder>
python3 pipeline/blender/spider/record.py <folder> --thin <thin folder>
```

MEASURED Dec 5, 2026: a second run of the first line at `ba45fbd5` wrote the same bytes as the first (the take of `86c4d6ba`, sha256 `4127e404a498dd7fbe50276bbdf00e2039da4d327adeaf1f0bc5f2d6499b881c`).

`--render <png> --view <a name of render.views>` adds a plain render of the shape, for a working look only. The file here is one take of that commit, copied as it was written.

## What it writes

- `spider.glb` (binary glTF 2.0, no packing, no map inside, no action), which lies here as `public/models/spider/spider.glb`: 10,316,060 bytes, sha256 `cfd87e92d14c4328e672a5bdc7e958347b81bdaa692cc7dbdfc7a653a3924ed6`; 120,359 points and 96,542 triangles in the file. One mesh, `spider`, of one material, `spider-hair-and-fangs`, with positions, normals, one set of UVs, tangents and the coat (`_COAT`, one float a point: 0 none, 1 the coat's full length; over nought on 5,441 points; nought on the eyes, the fangs, the bristles and the tips of the feet) and the tone (`_TONE`, one float a point, which the look lays onto the surface's own colour: 0.28 at the least, 1.0 at the most, 1 the colour as it is), hung on one skeleton, `spider-skeleton`, of 28 bones: `body`, `abdomen`, `fang-left`, `fang-right`, and three bones a leg (`leg-left-1-upper`, `-lower`, `-foot` to `leg-right-4-foot`; the legs count from the front to the back). The frame is the layout's: metres, +y up, ahead toward -z, the origin at the middle of the body, which stands 0.456 m over the floor at rest.
- with `--thin`, a second `spider.glb` in its own folder, which lies here as `public/models/spider/spider.rough.glb`: 3,113,576 bytes, sha256 `fbb728df43f46bf1684be4d3ea197fc62ce36641ebf4f1bcbbec71c320c21b35`; 38,083 points and 34,835 triangles. The same mesh, material, skeleton and bones with fewer and broader hairs (`thin` of `proportions.json`). `src/creatures/spider/draw.ts` hands it to every tier of the config that takes fewer samples than the fullest (today `rough` and `preview`), and the body's own file to the fullest; its name is the body's with the name of the lightest tier before its ending, since the config holds no key for it.
- `spider.skeleton.json`: every bone with its ends and its rest, the rule the ankles were stood by (`foot`: 0.32 of the config's lower leg long, 62 degrees steep to the floor, leaning in toward the hip). It stays on the machine of the bake.
- `spider.body.json`, by `record.py`: what `src/creatures/spider/body.json` holds, with the folder `under` and a note added.

## How the page lays it

No action of the file is played. At every tick `src/creatures/spider/skin.ts` sets all the bones but the body's from the rig's pose (`src/creatures/spider/rig.ts`). The rig's leg has two bones and the file's three: the rig's tip is the foot's tip; the ankle stands over it by the bake's own rule of the foot; the knee is found anew between the hip and that ankle from the lengths of the thigh and the shin, on the side the rig holds its own knee to. A foot lifted off the floor, and a leg stretched too far for that rule, is laid over toward the rig's straight lower leg. `tests/creatures/spider-skin.test.ts` holds it.
