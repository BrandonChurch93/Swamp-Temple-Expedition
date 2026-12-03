# The crown of the giant tree of the heart: how its file is made again

Written Dec 3, 2026, 4:05 PM MT, by `scenes_far_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

A stand-in until the lead has judged it (the lead's ruling of Dec 3, 2026, 3:27 PM MT). The page draws the crown as one grey stand-in (`../crown.ts`); the made file here is not handed to the page yet. Where this folder's files should lie in the end (beside the other units' made files, with a row in `ASSETS.md`) is asked of the lead.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `9c4a423` (take 5; take 4 was `ef8d4a1`, with the same script and other shape numbers)
- `pipeline/blender/heart/build.py`: the script
- `pipeline/blender/heart/shapes.json`: every shape number the script uses, each the build's starting number, and the three shares read off `LOOK`, named ESTIMATED

## What it reads

`config/showcase.json` (the seed, the path of the layout, the path of `LOOK` among the keys, the views), `world/layout.json` (the heart's area, its tallest tree as the trunk, the camera of `LOOK`; for a working render the rough solids of the outside areas and the sun) and `config/look.json` (the fog and the sky, for a working render only). It opens no picture.

## Where the crown's top, width and lower edge come from

- Top: the top of the layout's trunk, which is the top of the heart's bounds. The layout's note on the trunk says that height is CHOSEN so that the crown shows above the temple front from the causeway.
- Width and lower edge: read off `LOOK` by eye, unmarked, as three shares of the frame (`crown.inLook` in `shapes.json`: left and right of the width, the lowest leaves from the top; ESTIMATED), and carried by the camera the layout gives `LOOK` to the upright plane through the trunk's axis. The script writes what that gives, in metres, into `models.json` (`crown`), with what it then built (`crown.built`).
- No point and no solid of the layout moves. The crown is no solid: it stops nobody.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/heart/build.py -- --out <folder>
```

`--render <png> --view <a view of the config>` adds a plain render at that view's camera, and `--alone 1` one of the trunk and the crown alone, for a working look only.

MEASURED (Dec 3, 2026, 4:03 PM MT), on take 4: two runs on one machine wrote the same bytes of the crown's file. The file here is take 5 (Dec 3, 2026, 4:12 PM MT), one run: sha256 `c7987318882576d3b982b50b7e2d4e176861f732e53bea285a1c3f29c489704a`. UNKNOWN for take 5: a second run was not made.

## What it writes

- `models.json`: the table. The file of the part with its material names, its triangles and its bytes; and `crown`: the top, the lower edge, the width, left and right, in the frame of `world/layout.json`, with what was built.
- `giant-tree-of-the-heart-crown.glb`: binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose: the limbs from the trunk's upper part, the leaf masses and short strands of moss. The trunk itself is the layout's and is not in the file.

## What this file is not

A shape with no surface of its own: the surfaces, the light and the fog are `look_builder`'s. It is not judged, and nothing in the page shows it.
