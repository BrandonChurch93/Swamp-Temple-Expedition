# The built body of the spider: how it is made again

Written Dec 4, 2026, by `creatures_builder`, for the take of `2c0565dc` (the body's take 4, which holds the takes before it: `ea21f292`, `e915965d`, `df4878e6` and `6bf1031e`). `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/creatures-bake`, which is never merged into `main`:

- branch `agent/creatures-bake`, commit `2c0565dc`: the leg lengths of `main` (`creatures.spider.build` `legSpanM` 3.0, `upperLegM` 0.7, `lowerLegM` 1.05), the legs thinner with a swell at each joint and a blunt foot (`2ace9d8b`), the fang holders smaller and the feelers thinner (`df4878e6`), the fore body broader and carried lower, the feelers short thick limbs held forward and the hind body rounder (`e915965d`), the feelers of three parts, jointed like short legs (`ea21f292`), the hind body larger and higher (`2c0565dc`); the body hangs under the layout's stand by `creatures.spider.build.standLowerM`
- `pipeline/blender/spider/build.py`: the script
- `pipeline/blender/spider/proportions.json`: every shape number the script uses, each the build's starting number
- `pipeline/blender/spider/record.py` (no `bpy`): writes the record of the skeleton that the page reads, as it stands since commit `32f894e4` of the same branch

## What it reads

`config/showcase.json` (the unit, the path of the layout, `creatures.spider`) and `world/layout.json` (the solid of the spider and the floor of its hall). The script reads no generated picture. The shares of the shape were set by eye beside the spider's sheet (`T-E`, as `keys` names it) and the picture S08 and stand in `proportions.json`, each said to be so.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`, sha256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, from https://mirrors.ocf.berkeley.edu/blender/release/Blender4.5/), unpacked under `.tools/`. On the bake branch at `2c0565dc` (`record.py` as at `32f894e4`; it reads what the build wrote and runs no Blender):

```
.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/spider/build.py -- --out <folder>
python3 pipeline/blender/spider/record.py <folder>
```

`--render <png> --view <a name of render.views>` adds a plain render of the shape, for a working look only. The file here is one take of that commit, copied as it was written.

## What it writes

- `spider.glb` (binary glTF 2.0, no packing, no map inside, no action), which lies here as `public/models/spider/spider.glb`: 831,152 bytes, sha256 `9b3ce5049814bf1f8cb82975b8e4235de083ac92cd31eaf6814ba4aa4290c930`; 10,239 points and 13,952 triangles in the file. One mesh, `spider`, of one material, `spider-hair-and-fangs`, with positions, normals, one set of UVs, tangents and the coat (`_COAT`, one float a point: 0 none, 1 the coat's full length; over nought on 5,441 points; nought on the eyes, the fangs, the bristles and the tips of the feet), hung on one skeleton, `spider-skeleton`, of 28 bones: `body`, `abdomen`, `fang-left`, `fang-right`, and three bones a leg (`leg-left-1-upper`, `-lower`, `-foot` to `leg-right-4-foot`; the legs count from the front to the back). The frame is the layout's: metres, +y up, ahead toward -z, the origin at the middle of the body, which stands 0.456 m over the floor at rest.
- `spider.skeleton.json`: every bone with its ends and its rest, the rule the ankles were stood by (`foot`: 0.32 of the config's lower leg long, 62 degrees steep to the floor, leaning in toward the hip). It stays on the machine of the bake.
- `spider.body.json`, by `record.py`: what `src/creatures/spider/body.json` holds, with the folder `under` and a note added.

## How the page lays it

No action of the file is played. At every tick `src/creatures/spider/skin.ts` sets all the bones but the body's from the rig's pose (`src/creatures/spider/rig.ts`). The rig's leg has two bones and the file's three: the rig's tip is the foot's tip; the ankle stands over it by the bake's own rule of the foot; the knee is found anew between the hip and that ankle from the lengths of the thigh and the shin, on the side the rig holds its own knee to. A foot lifted off the floor, and a leg stretched too far for that rule, is laid over toward the rig's straight lower leg. `tests/creatures/spider-skin.test.ts` holds it.
