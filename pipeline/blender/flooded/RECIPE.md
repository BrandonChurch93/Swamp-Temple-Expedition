# The stone of the flooded room: how its files are made again

## What a sheet would hold

Written Dec 5, 2026, 12:04 AM MT, by `walk_builder`, by the lead's note n2700 (Dec 4, 2026, 9:46 PM MT, point 5): "Put what a sheet would hold at the head of each room's RECIPE.md: the judged view and its tick, the parts and their rows, the gaps beside the picture. The kit's sheets are mine to add." It stands here, under the recipe of `scenes_far_builder`, whose words above are kept as they were. Nothing here is called approved or finished.

### The judged view

- View `flooded.test` of `config/showcase.json`: world/layout.json, the camera of S09, beside `S09`, in the state it names: the preset `flooded` at tick 0.
- The unit's pictures (`units.flooded.keys`): `S09`, `S10`, `T-I`.
- Drawn with `npm run build`, then `npm run still -- --scene world --view flooded.test --out <png>` (the film tier), then `npm run compare -- --view flooded.test --still <png>`: the still beside the picture, unmarked.

### The parts and their rows

`src/scenes/flooded/parts.json` holds 57 rows. 38 name a made file, which the page draws: 22 of `scenes_far_builder` (they read built by its script) and 16 of this take, which read `stand-in`: a row's word changes on the lead's word only. 19 are drawn grey.

| Row | Made file (full set) | Triangles |
|---|---|---|
| Floor of the deep pool, far part | `floor-of-the-deep-pool-far-part.glb` | 412 |
| Floor of the deep pool, main part | `floor-of-the-deep-pool-main-part.glb` | 1,548 |
| Kerb along the back ledge | `kerb-along-the-back-ledge.glb` | 328 |
| Kerb along the landing | `kerb-along-the-landing.glb` | 1,008 |
| Kerb along the right ledge | `kerb-along-the-right-ledge.glb` | 1,618 |
| Kerb along the widened left end, front | `kerb-along-the-widened-left-end-front.glb` | 654 |
| Kerb along the widened left end, side | `kerb-along-the-widened-left-end-side.glb` | 600 |
| Left wall, above the doorway | `left-wall-above-the-doorway.glb` | 604 |
| Left wall, beyond the doorway | `left-wall-beyond-the-doorway.glb` | 2,514 |
| Left wall, near part | `left-wall-near-part.glb` | 6,152 |
| Right wall | `right-wall.glb` | 6,298 |
| Roof slabs, back left edge | `roof-slabs-back-left-edge.glb` | 584 |
| Wading ledge: along the right wall | `wading-ledge-along-the-right-wall.glb` | 1,258 |
| Wading ledge: back ledge widened at the left end to the side doorway | `wading-ledge-back-ledge-widened-at-the-left-end-to-the-side-doorway.glb` | 428 |
| Wading ledge: in front of the back wall | `wading-ledge-in-front-of-the-back-wall.glb` | 1,342 |
| Wading ledge: landing at the foot of the stair | `wading-ledge-landing-at-the-foot-of-the-stair.glb` | 910 |

Drawn grey: Water of the flooded room; Carved head on the back wall, left (ring); Carved head on the back wall, middle (no ring); Carved head on the back wall, right (ring); Carved head on the right wall, far (ring half in the water); Carved head on the right wall, near (no ring); Ring head under the surface, in the pool; Ring, back wall left head; Ring, back wall right head; Ring, right wall far head (half in the water); Ring under the surface; Sunken head, toppled, wrapped in roots; Sunken head, pitted, on its side; Sunken boulder or broken piece; Sunken plank; Pale roots on the floor under the water; Floor joined where the layout lists none, 1; Floor joined where the layout lists none, 2; Floor joined where the layout lists none, 3.

The back wall is plain stone. Its ray and its three carved heads are not made: that step is stopped until the lead's word (n2650, n2700 point 4).

### The gaps beside the picture

Looks (the lead's note n2770, point 1: small copies, unmarked): `looks/take1-frame-of-the-page-film-flooded-test-on-091780c8.webp`, the page's still of `walk_builder`'s take 1 at the film tier, at half its size.

Take 1 of `walk_builder` (Dec 5, 2026, 12:21 AM MT, the still drawn on `091780c8`, sha256 `084fb7b8...`), the three largest, by eye, side by side, unmarked:

1. The water is a flat, matt, pale sheet: no clear amber water, no mirror of the walls and the heads, no rings on it, nothing seen under it (S09: the sunken slab, the roots on the pool's floor).
2. No ray from the roof hole and no warm pool of light under it: a white square lies on the water instead, and the room is lit even and dim. The ray is stopped until the lead's word; the light is the look's.
3. The five carved heads are pale boxes (the three on the back wall are stopped; the two on the right wall are asked of the lead, Dec 5, 2026, 12:22 AM MT); no moulded frame round the doorway at the left, no hanging roots, no moss or wet runs on the walls.

Written Dec 4, 2026, 1:41 PM MT, by `scenes_far_builder`. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

First built for take 37 of the hall of roots (the lead's note n2482 of Dec 4, 2026, 1:35 PM MT, points 1 and 2): the stair mouth and what stands behind the hall's way on, in stone. The rest of the room is not built yet.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `7fc82198` (take 1, handed in Dec 4, 2026, 1:41 PM MT)
- `pipeline/blender/flooded/build.py`: runs the hall's script, `pipeline/blender/roots/build.py`, as a file of this folder; that script builds the unit whose folder its file lies in
- `pipeline/blender/flooded/shapes.json`: `only`, the names of the layout's solids that are built; `stone`, the hall's numbers for its blocks, without its growth in the joints; `stone.plain`, the solids laid as one plain box (the steps, the far door, a wall thinner than 0.05 m); `tiers`, the two sets

## What it reads

`config/showcase.json` (the seed, the paths of the layout, the inventory and the look file, the tiers' names), `world/layout.json` (the room's area and its solids), `world/inventory.json`, `config/look.json` (the names of its surfaces only). No picture is read.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/flooded/build.py -- --out <folder>
```

## What it writes

- `models.json` and, under `rough/`, the smaller set's `models.json`: the table. Each file with its part, its material names, its triangles, its bytes and its sha256.
- 22 files of binary glTF 2.0 a set, each a thing of the layout under its own name, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose. Nothing stands past its layout's box.

## What this file is not

A shape with no surface of its own: the surfaces, the light and the fog are `look_builder`'s.

## Take 1 of `walk_builder` (Dec 5, 2026, 12:04 AM MT)

- branch `agent/walk-rooms-bake`, commit `69ac9396`; the same command as above, in that branch's tree.
- What changed: `shapes.json` only: `only` names 16 solids more; the ten steps are named one by one in `stone.plain.names`; `stone.faces` holds a row for the ledges, the kerbs, the left wall's pieces, the right wall and the roof's back left edge.
- 38 files: 22 the same bytes as `scenes_far_builder`'s in both sets (MEASURED), 16 made anew. The full set 45,756 triangles and 2,511,452 bytes, the smaller set 29,362 triangles and 1,796,248 bytes. No made file stands more than 0.012 m out of its thing's box (MEASURED).

