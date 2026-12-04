# The generated picture of the alligator's hide, and the sheets made out of it

Made by `creatures_builder` on Dec 3, 2026: the picture at 10:41 AM MT, the first sheets at 10:43 AM MT, this recipe at 10:45 AM MT; the sheets cut from the picture's middle, and these lines, at 11:04 AM MT. Under the lead's ruling of 9:26 AM MT and rule 6 as the lead's note of 10:04 AM MT words it (material sheets, height maps and normal maps for the kit's materials may be made with the workspace's own picture generator; `kit/06-ASSETS.md`, Generated and working pictures). The row of each file stands in `ASSETS.md`, Generated pictures.

## The files this recipe covers

- `alligator-hide.generated.png`: the generated picture, untouched, as the tool returned it. 8,319,231 bytes, 2048 x 2048 px, RGB, sha256 `a804204d3ef0fa891d7eb3d8e0615c49a92bcde3b82f1ae0375ce42eb32ab10b`.
- `sheets.py` and `sheets.params.json`: the script that makes the sheets out of it, and its numbers.
- The made sheets, `alligator-hide.colour.png`, `alligator-hide.height.png` and `alligator-hide.normal.png`: laid beside the alligator's model, in `public/models/alligator/`, and listed there in the table the look reads (`models.json`, under `maps`, by the material's name `alligator-hide`; `src/world/maps.ts` of the look), with the take of the model whose UVs count in tiles of this size (`agent/creatures-bake` at `07a5c8d`; the lead's word of Dec 3, 2026, 10:50 AM MT: that take is handed in with the three sheets, in one hand-in). What the script made stands in `src/creatures/alligator/sheets.json`, written by the script. Until that hand-in is on the branch the sheets are in no folder of the repo.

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
python3 pipeline/generated/alligator/sheets.py --out public/models/alligator --table models.json --record src/creatures/alligator/sheets.json
```

With Python 3, `numpy`, `Pillow` and `scipy`. The script reads the generated picture and never writes it. It cuts the tile from the even field of square scales about the picture's middle (`window01`, `windowMid01`): it finds how far a row of scales lies from the next by laying the picture over itself, takes a whole count of rows across and down, and sets the cut within one row's step where its two edges agree best. It brings the cut to `sizePx`, lays it over its own middle near the edges so that it repeats, takes out most of the slow change of brightness, makes it brighter by `lift`, and writes the colour (sRGB); the height (linear, 16 bits grey, 0 the deepest) is the colour's brightness counted only up to the width of a scale, and the normal map (linear, +y up in the map, row 0 of the file is v = 1) is made from that height for `reliefM` of depth on the tile. `--table` sets the entries of its materials in the folder's table and leaves every other line of it; `--record` names the file that says what was made. New pixels: no content credentials block is carried over. Run twice, it wrote the same bytes (MEASURED, Dec 3, 2026).

The first sheets (10:43 AM MT) brought the whole picture to the tile. Laid side by side that showed bands: the picture's scales are square in its middle and small and round toward its borders (the lead's note of 10:50 AM MT: break the bands by script if that can be done without a new generated take). It could: since 11:04 AM MT the tile is cut from the middle alone, 825 by 912 px of the picture's 2048 (left 723, top 645), a row of scales every 165 px across and 152 px down, which is a tile of 0.1611 m along the animal and 0.1781 m round it. Since Dec 3, 2026, 9:39 PM MT the picture is laid over 1.04 m (`pictureM`), which is a tile of 0.4189 m by 0.4631 m, and `reliefM` is 0.0104, larger by as much, so that the three pictures are byte for byte what they were: on the body the plates of the first size came to 18 mm and read as fine upright ribs beside `T-F` (the hide take of the bake, `fbb72f66`). Looked at by its maker as three by three tiles, unmarked: an even field of square scales in rows; a faint line stays where a tile ends, one row of scales at that line is laid double, and the same few scales come again every tile.

The tone, MEASURED by script on Dec 3, 2026 (mean brightness of 255, Rec. 709): the animal of `T-F` (the darkest fifth of the sheet's picture) 71.6; the generated picture 52.7. `lift` is 1.3 for that. The working render of 10:47 AM MT read 28.3 because its sun stood behind the flank the view looks at; with the sun turned (`agent/creatures-bake`, `ec1c8a3`) and this sheet it reads 60.0. So the dark render was its light for the greater part, and the picture's tone for the rest.

As made on Dec 3, 2026, 11:04 AM MT (MEASURED by the script):

| File | Bytes | sha256 |
|---|---|---|
| `alligator-hide.colour.png` | 2,090,422 | `6681b1b6df88c88a708f2b315afd7fd6e5630196c3c092fbe6e2391c69b9c2eb` |
| `alligator-hide.height.png` | 1,901,199 | `6743800dbc113f516529a161435cf8325e45ee4276bf7bf435f647ef8a614e9e` |
| `alligator-hide.normal.png` | 2,744,617 | `eb9692a02e81de779d44b6269099b651a07cb36137aedeb18c84a5e9db9d8fa4` |

Seen on the body: `agent/creatures-bake` at `07a5c8d`, `build.py` with `--sheet` and `--relief`, a working render (the sheet laid as the look would lay it, repeating by the UVs). There the sheet lies by the metre: round the body from the middle of the back down both sides alike, on the jaw by its own rings, on a toe by its own length and girth. MEASURED by the bake script, the share of the area on which a tile is drawn out more than 2 times as long as wide: the skin 0.142 (none of it on the tail; the most, 0.298, in the third tenth of the length, where the folds of the neck are), the legs 0.230, the lower jaw 0.474, the scutes 0.621 (their steep sides), the eyes 0.573 (their undersides). Known faults of this take, STATED by eye: the teeth and the eyes wear the hide's sheet, having no material of their own; each scale carries a little light and shade of its own, where the look wants colour without light. How the look draws it is UNKNOWN: no page has drawn it.
