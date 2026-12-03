# The generated picture of the alligator's hide, and the sheets made out of it

Made by `creatures_builder` on Dec 3, 2026: the picture at 10:41 AM MT, the sheets at 10:43 AM MT, this recipe at 10:45 AM MT. Under the lead's ruling of 9:26 AM MT and rule 6 as the lead's note of 10:04 AM MT words it (material sheets, height maps and normal maps for the kit's materials may be made with the workspace's own picture generator; `kit/06-ASSETS.md`, Generated and working pictures). The row of each file stands in `ASSETS.md`, Generated pictures.

## The files this recipe covers

- `alligator-hide.generated.png`: the generated picture, untouched, as the tool returned it. 8,319,231 bytes, 2048 x 2048 px, RGB, sha256 `a804204d3ef0fa891d7eb3d8e0615c49a92bcde3b82f1ae0375ce42eb32ab10b`.
- `sheets.py` and `sheets.params.json`: the script that makes the sheets out of it, and its numbers.
- The made sheets, `alligator-hide.colour.png`, `alligator-hide.height.png` and `alligator-hide.normal.png`: NOT in the repo yet. They are laid beside the alligator's model, in `public/models/alligator/`, and listed there in the table the look reads (`models.json`, under `maps`, by the material's name `alligator-hide`; `src/world/maps.ts` of the look), with the take of the model whose UVs count in tiles. The take on the branch today (`agent/creatures-bake` at `12b8d03`) has one unwrap of the whole animal; the bake script counts in tiles from `ebbd84c` of that branch on. Until the lead chooses such a take the sheets are made again by the command below, which writes the same files: their sizes and sha256 as made on Dec 3, 2026, 10:43 AM MT stand in the table at the end.

## The tool

The workspace's own picture generator, named `generate_image` by the workspace (`ASSETS.md`, Terms of the tools, The workspace's own picture generator). The call named its model, `nano_banana_pro`, and asked for `aspect_ratio` `1:1`. No sign-up was made and no key was used.

## The references passed

In this order: `LOOK`, `S02` and `T-F` (the keys of `config/showcase.json`: `LOOK`, and the two pictures `creatures.alligator.pictures` names), each as a smaller copy, 1600 x 900 px, JPEG, made by script in a folder git ignores (the tool refuses the full files: STATED by `scenes_near_builder` in `pipeline/generated/boardwalk/RECIPE.md` on its branch; not tried again here). Each file's sha256 was checked against the config before it was read. The files under `references/approved/` were read and not changed.

## The takes

`work.takesPerAsset` allows 4 takes of one sheet. One take was made, and it is kept.

Why this one: looked at by its maker beside `T-F`, as small unmarked copies side by side. Small domed scales, squarish and oval, in rows, with darker creases, very dark olive grey, as the flank and the limbs of the alligator of `T-F`; no grid, cells, numbers, lines or text on it; no person, brand, monument, carving or readable text; no animal and no scene. What is off, STATED by eye: the scales lie in bands, larger ones in the middle of the picture and smaller ones above and below, which shows as bands when the sheet repeats; each scale carries a little light and shade of its own, where the look asks for a colour with none; the rows run from top to bottom of the picture and not from left to right as the words asked, which is why the skin's UVs lay the picture's upright side round the body.

## The words, exactly as sent

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: black water, cypress trunks, a weathered plank boardwalk. Image 3 is a reference picture of the alligator of this world, whole, lying on mud. Use them only for the kind of animal, the kind of skin, its colours and its wear, so that the result belongs to the same world. Do not copy their composition, do not show an animal and do not show a scene. Make the hide of this alligator as a square texture, about forty centimetres wide and forty centimetres high: the skin of its flank and its limbs. It is a flat material texture for a real-time 3D world, not a scene: seen exactly straight on, no perspective, the skin fills the whole square image from edge to edge with the same scale everywhere. Even, soft, shadowless overcast light from the front: no sunlight, no cast shadows, no dark vignette, no bright spot, no fog. No mud, no moss, no algae, no water, no wet shine and no drops on it (those are added later). No eye, no mouth, no teeth, no claws, no big keeled plates of the back, no edge of a body. No objects, no text, no letters, no numbers, no borders, no frame, no lines drawn across it, no grid. The left edge should continue into the right edge and the top into the bottom, so that it can repeat. Tough leathery reptile skin of many small scales, each two to three centimetres across: rounded squarish and oval scales, slightly domed, some with a low blunt ridge along their middle, lying in loose uneven rows that run from left to right, with narrow darker creases between them and finer wrinkles in the creases. Very dark olive brown to nearly black, the tops of the scales a little lighter and greyer, dry and matte, the same tone and the same wear everywhere across the whole image, natural variation with no repeated motif and no single large mark.
```

## The sheets

```
python3 pipeline/generated/alligator/sheets.py --out <folder>
```

With Python 3, `numpy`, `Pillow` and `scipy`. The script reads the generated picture and never writes it. It brings the picture to `sizePx`, lays it over its own middle near the edges so that it repeats, takes out most of the slow change of brightness, and writes the colour (sRGB); the height (linear, 16 bits grey, 0 the deepest) is the colour's brightness counted only up to the width of a scale, and the normal map (linear, +y up in the map, row 0 of the file is v = 1) is made from that height for `reliefM` of depth on a tile of `tileM`. New pixels: no content credentials block is carried over from the picture.

As made on Dec 3, 2026, 10:43 AM MT (MEASURED by the script):

| File | Bytes | sha256 |
|---|---|---|
| `alligator-hide.colour.png` | 2,032,724 | `86e55b91d6f7a40997cadcb58259caffb65379746be0c0daeb9629109e2b54a2` |
| `alligator-hide.height.png` | 1,907,388 | `afae3614d54bdb53aea1a19d49dbd91fc924acc10f459604c94acd59637c04a4` |
| `alligator-hide.normal.png` | 2,438,451 | `4e6cb8df7da9478e6bdef0fc88f5dc2f8be78358b10505ca86addb3ecb42f39b` |

Seen on the body: `agent/creatures-bake` at `ebbd84c`, `build.py` with `--sheet` and `--relief`, a working render (the sheet laid as the look would lay it, repeating by the UVs). STATED by eye beside `T-F`: the rows of scales ring the trunk and the tail as on the sheet; on the top of the head and on the toes the scales are drawn out long, because the count of tiles round the body is one number from nose to tail; the render is darker than the sheet. How the look draws it is UNKNOWN: no page has drawn it.
