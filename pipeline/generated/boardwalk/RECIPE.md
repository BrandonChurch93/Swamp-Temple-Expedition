# Generated pictures of the boardwalk, and the sheets made out of them

Made by `scenes_near_builder` on Dec 3, 2026, between 10:08 and 10:22 AM MT (the pictures at 10:08, 10:09 and 10:18; the sheets at 10:22; the cut wood at 10:51 AM MT and the hanging moss at 11:58 AM MT, with its second take at 1:49 PM MT, came after), under the lead's ruling of 9:26 AM MT and its note of 10:04 AM MT (material sheets, height maps and normal maps for the kit's materials may be made with the workspace's own picture generator; `kit/06-ASSETS.md`, Generated and working pictures). The row of each file stands in `ASSETS.md`, Generated pictures.

## The files this recipe covers

- The generated pictures, untouched, as the tool returned them: the six `*.generated.png` of this folder (table below).
- `sheets.py` and `sheets.params.json`: the script that makes the sheets out of them, and its numbers.
- The made sheets, which lie beside the models in `public/models/boardwalk/` and are listed there in `models.json` under `maps`: for each of `swamp-trunk-bark`, `dock-and-boardwalk-wood`, `leafy-door-vines` and `cut-vine-wood` a `.colour.png`, a `.normal.png` and a `.height.png`; for `vine-leaf` and for `hanging-moss` a `.colour.png` with alpha. A sheet is laid there only when a shape of the unit wears its material.

## The tool

The workspace's own picture generator, named `generate_image` by the workspace (`ASSETS.md`, Terms of the tools, The workspace's own picture generator). Each call named its model, so the model is known: `gpt_image_2_6_flare` for the leaf and for the moss (with `background: "transparent"`), `nano_banana_pro` for the four others. Every call asked for `aspect_ratio` `1:1`. No account was opened and no key was used.

## The references passed

To every call, in this order: `LOOK` and `S02` (the keys of `config/showcase.json`; the two pictures of the unit `boardwalk`), each as a smaller copy, 1600 x 900 px, JPEG, made by script in a folder git ignores. The tool refused the full files (MEASURED: "Media input exceeds the size limit"). The files under `references/approved/` were read and not changed.

## The takes

`work.takesPerAsset` allows 4 takes of one sheet. Takes not kept are not in the repo.

| File | Model | Size as returned | Takes made | Take kept | Why this one | sha256 |
|---|---|---|---|---|---|---|
| `vine-leaf.generated.png` | `gpt_image_2_6_flare` | 1254 x 1254 px, RGBA | 1 | 1 | six sprigs, each apart from the others, olive and moss greens with yellowing leaves as the leaves of the two pictures have them; no ground, no shadow | `77bd30707257deeedca17b9c07de6e5e4d3c237d74c460c2c289e34ed9b4aa03` |
| `swamp-trunk-bark.generated.png` | `nano_banana_pro` | 2048 x 2048 px, RGB | 1 | 1 | long peeling red-brown strips, as on the trunks of `LOOK` | `1dedd1df94a36ed1cc2f49aa616993a68b97e867eae03951c04a6da08bb31345` |
| `dock-and-boardwalk-wood.generated.png` | `nano_banana_pro` | 2048 x 2048 px, RGB | 2 | 2 | take 1 had brown stains that showed as a pattern when the sheet repeats; take 2 is even silver-grey grain with fine checks, as the dry boards of `S02` | `703aa3d63234999a1349275dbf18299d04cb002f5e2d1923e76e45f2bec6903f` |
| `leafy-door-vines.generated.png` | `nano_banana_pro` | 2048 x 2048 px, RGB | 1 | 1 | ropy grey-brown bark with a green cast and fibres that lean, as the hanging vines of `S02` | `d53180174a7ac3fa5e55cc1529cba11ce47fc5039448141af71993a5eca90ec5` |
| `cut-vine-wood.generated.png` | `nano_banana_pro` | 2048 x 2048 px, RGB | 2 | 2 | take 1 was pale cream, paler than the cut ends and the chips on the planks of `LOOK`; take 2 is their warm orange-tan, torn and stringy | `efc2fd72dbbc1b5e7f655549803ac09da9ec8c247849680081c703ccc9b27a70` |
| `hanging-moss.generated.png` | `gpt_image_2_6_flare` | 1254 x 1254 px, RGBA | 2 | 2 | take 1 was five tresses, each denser down its middle with wisps at its sides, which read in the look's frame as a hanging twig with side twigs; take 2 is five loose veils, each a thin curtain of fine threads that hang beside each other with gaps between them, paler, as the moss that drapes from the limbs at the top of `LOOK`; no branch, no ground, no shadow | `9f1874a3c80459105c47d9d6bbc875ac14c55072eec1ea443b9d395891c86d5e` |

Each kept take was looked at by its maker beside `LOOK` and `S02`, as small unmarked copies. None came back with a grid, cells, numbers, lines or text on it. None shows a person, a brand, a monument, a carving or readable text.

## The words, exactly as sent

### `vine-leaf.generated.png` (take 1)

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: cypress trunks, hanging woody vines, a weathered plank boardwalk. Use them only for the kind of plant, the wood, the colours and the amount of wear, so that the result belongs to the same world. Do not copy their composition and do not show a scene. Make a square sheet of leaf cut-outs for the hanging vines of this world, on a fully transparent background. Six separate small sprigs of a swamp climbing vine, each a short thin brown woody twig carrying five to nine small pointed oval leaves, each sprig different in shape and bend. Every sprig is seen flat from the front as if pressed, and lies well apart from the others with clear empty space all round it: none touching, none overlapping, none cut by the edge of the image. Leaves in deep muted olive and moss greens, a few older ones yellowing or brown-spotted, with a visible midrib and fine veins, matte, a few with small insect holes and torn tips. Even, soft, shadowless light from the front: no drop shadows, no glow, no outline round the shapes. Nothing else in the image: no ground, no background, no text, no letters, no numbers, no borders, no frame, no lines, no grid.
```

### `swamp-trunk-bark.generated.png` (take 1)

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: cypress trunks, hanging woody vines, a weathered plank boardwalk. Use them only for the kind of plant, the wood, the colours and the amount of wear, so that the result belongs to the same world. Do not copy their composition and do not show a scene. Make the bark of the old swamp cypress trunks of this world as a square texture, about one metre of trunk wide and one metre high. It is a flat material texture for a real-time 3D world, not a scene: seen exactly straight on, no perspective, the surface fills the whole square image from edge to edge with the same scale everywhere. Even, soft, shadowless overcast light from the front: no sunlight, no cast shadows, no dark vignette, no bright spot, no fog. No moss, no lichen, no water, no wet patches and no leaves on it (those are added later). No objects, no text, no letters, no numbers, no borders, no frame, no lines drawn across it, no grid. The left edge should continue into the right edge and the top into the bottom, so that it can repeat. Deep vertical fibrous ridges and furrows running from top to bottom, long peeling stringy strips, reddish brown to grey brown with darker furrows, dry and rough, natural variation with no repeated motif and no single big knot.
```

### `dock-and-boardwalk-wood.generated.png` (take 2)

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: cypress trunks, hanging woody vines, a weathered plank boardwalk. Use them only for the kind of plant, the wood, the colours and the amount of wear, so that the result belongs to the same world. Do not copy their composition and do not show a scene. Make the old wood of the boardwalk planks of this world as a square texture, about one metre by one metre of one continuous weathered wood surface with the grain running from left to right. It is a flat material texture for a real-time 3D world, not a scene: seen exactly straight on, no perspective, the surface fills the whole square image from edge to edge with the same scale everywhere. Even, soft, shadowless overcast light from the front: no sunlight, no cast shadows, no dark vignette, no bright spot, no fog. No moss, no lichen, no water, no wet patches and no leaves on it (those are added later). No objects, no text, no letters, no numbers, no borders, no frame, no lines drawn across it, no grid. The left edge should continue into the right edge and the top into the bottom, so that it can repeat. Silver grey to grey brown sun-bleached, rain-worn softwood, the same tone and the same wear everywhere across the whole image: long raised grain lines, many fine cracks and checks along the grain, a few very small knots. No stains, no water marks, no dark or light patches, no blotches, no streaks across the grain. No gaps between planks, no plank edges, no nails, no screws, no paint: one unbroken, evenly coloured surface of wood grain only.
```

### `leafy-door-vines.generated.png` (take 1)

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: cypress trunks, hanging woody vines, a weathered plank boardwalk. Use them only for the kind of plant, the wood, the colours and the amount of wear, so that the result belongs to the same world. Do not copy their composition and do not show a scene. Make the bark of the thick woody hanging vines (lianas) of this world as a square texture, about thirty centimetres wide and thirty centimetres high, the vine running from top to bottom. It is a flat material texture for a real-time 3D world, not a scene: seen exactly straight on, no perspective, the surface fills the whole square image from edge to edge with the same scale everywhere. Even, soft, shadowless overcast light from the front: no sunlight, no cast shadows, no dark vignette, no bright spot, no fog. No moss, no lichen, no water, no wet patches and no leaves on it (those are added later). No objects, no text, no letters, no numbers, no borders, no frame, no lines drawn across it, no grid. The left edge should continue into the right edge and the top into the bottom, so that it can repeat. Tough ropy bark with long twisting lengthwise fibres and shallow furrows that run from top to bottom and lean a little, as on a twisted liana; grey brown with a muted olive green cast in places; small lenticel bumps; dry, matte.
```

### `cut-vine-wood.generated.png` (take 2, made Dec 3, 2026, 10:51 AM MT; the words of take 1, which is not kept, asked for "pale cream to light orange-tan" fibres and are not given here)

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: cypress trunks, hanging woody vines, a weathered plank boardwalk. Use them only for the kind of plant, the wood, the colours and the amount of wear, so that the result belongs to the same world. Do not copy their composition and do not show a scene. Make the freshly torn inner wood of a cut vine or branch of this world, in the warm orange-tan colour of the splintered ends of the cut stems and of the chips lying on the planks in image 1, as a square texture about ten centimetres across. It is a flat material texture for a real-time 3D world, not a scene: seen exactly straight on, no perspective, the surface fills the whole square image from edge to edge with the same scale everywhere. Even, soft, shadowless overcast light from the front: no sunlight, no cast shadows, no dark vignette, no bright spot, no fog. No moss, no lichen, no water, no wet patches and no leaves on it (those are added later). No objects, no text, no letters, no numbers, no borders, no frame, no lines drawn across it, no grid. The left edge should continue into the right edge and the top into the bottom, so that it can repeat. Warm orange-tan to terracotta raw heartwood fibres, the same warm tone everywhere, stringy and splintered, long torn fibres running from top to bottom with small raised splinters and frayed strands, a little paler cream where a fibre stands up, fresh and dry, matte, darker red-brown between the fibres. Not pale, not white, not yellow, not grey.
```

### `hanging-moss.generated.png` (take 2, made Dec 3, 2026, 1:49 PM MT; the words of take 1, which is not kept, asked for "five separate long tresses", each "a little darker and denser down the middle", and are not given here)

```
Image 1 and image 2 are reference pictures of one misty swamp world at early morning: cypress trunks, hanging woody vines, a weathered plank boardwalk. Use them only for the kind of plant, the colours and the amount of wear, so that the result belongs to the same world. Do not copy their composition and do not show a scene. Make a square sheet of hanging moss cut-outs for the cypress limbs of this world, on a fully transparent background. Five separate loose veils of Spanish moss side by side, as the pale moss that drapes from the high limbs in image 1: each veil is a thin, airy curtain of many very fine, long, nearly parallel threads that all hang straight down from a short ragged top edge near the top of the image, each thread its own length, gently wavy with small curls, so that the veil thins out downward into a few single long threads and ragged tips. No central stem, no thick core, no side twigs branching off at an angle, nothing like a conifer twig or a feather: the threads hang beside each other like hair or a torn net, evenly thin across the whole width of the veil, with many narrow gaps between them where the background shows through. Each veil differs in width, in length and in how sparse it is; one is short and wide, one long and narrow. Every veil is seen flat from the front and stands well apart from the others with clear empty space on both sides: none touching, none overlapping, none cut by the edge of the image. Pale silvery grey with a faint warm grey-green cast, dry and matte, the same pale tone across each veil. Even, soft, shadowless light from the front: no drop shadows, no glow, no outline round the shapes. Nothing else in the image: no branch, no ground, no background, no text, no letters, no numbers, no borders, no frame, no lines, no grid.
```

## The sheets

```
python3 pipeline/generated/boardwalk/sheets.py --out <a folder git ignores>
```

MEASURED on the maker's machine: Python 3.14.8, Pillow 13.0.0, NumPy 2.5.5, SciPy 1.18.1. The script reads the generated pictures and never writes them.

- A sheet that repeats (`tiles` in `sheets.params.json`): the picture is brought to `sizePx`, laid over its own middle near the edges so that it runs on into itself, and the slow change of brightness across it is taken out in part. The height is the brightness of that colour sheet without its slow part (bright stands high, dark lies deep), and the normal map is the slope of that height. So the furrows of the colour, the height and the normal map lie in the same places.
- A sheet of cards (`cards`): the picture keeps its own size and its own alpha; each sprig (of the moss: each tress) is lifted out alone and the sprigs are laid out again in rows, so that each has a box to itself (in the picture as generated the boxes of leaning sprigs overlap); the colour of the nearest leaf is written under the clear pixels, so that no dark rim shows where the look cuts the alpha. `sheets.json` in the output names the box of each sprig.
- The bake (`pipeline/blender/boardwalk/build.py` on `agent/scenes-near-bake`, flag `--sheets <that folder>`) copies the sheets a shape wears beside the models and writes their rows into `models.json`; `pipeline/blender/boardwalk/RECIPE.md` holds the whole command.
- `tone` (a key of a row of `tiles`): the colour sheet alone keeps `keepColour` of each pixel's colour beside its own grey and is made `gain` times as bright; the height and the normal map are those of the picture as it came. `cut-vine-wood` has it since Dec 6, 2026, 3:09 AM MT (keepColour 0.8, gain 0.75: the cut ends and the chips read brighter and more orange in the frame than `LOOK`'s; the measure stands in `ASSETS.md`), made with `--only cut-vine-wood`: the colour sheet is 464,629 bytes, sha256 `a15ef10c2b45f370fa16051aeb8353ab188e4ce1550ffd6eb465bbe612a7546e`; the other two files came out byte for byte as before.

## Sheets drawn by script

`log-cut-end.colour.png` (Dec 5, 2026; the lead's note n2940 of 6:01 AM MT, point 6: "the log run's logs toward S06") is drawn by `sheets.py` alone (`face`), from no picture and by no service: nothing is generated, nothing paid for, nothing downloaded. The machine has a picture generator; a script was taken because the sheet is plain (rings round a heart) and a script's take is the same every time. It is the cut end of a felled trunk seen flat on: year rings round a dark heart, a few cracks out from the heart, fine grain, darker toward the rim. Every number of it is a row of `faces` in `sheets.params.json`, with a note. Made by `python3 pipeline/generated/boardwalk/sheets.py --out <folder> --only log-cut-end`. It wears no relief of its own: a file that wears it names the relief beside it in its row of `mapsByFile`. Takes: counted in `ASSETS.md` (at most `work.takesPerAsset`).

## A sheet made from a made sheet

`hanging-moss-thread.colour.png` (take 180, Dec 12, 2026; the deputy's note n4485 of 6:16 AM MT, point 2: "an own moss sheet for your trunk files, colour times 1.6, the cut-out thinned from 7 to 4 texels, no look number") is made by `thread_sheet.py` out of the made sheet `public/models/boardwalk/hanging-moss.colour.png`, which is read and never written. Nothing is generated, nothing paid for, nothing downloaded. Its numbers are the row `threads` of `sheets.params.json`; the seed is the config's, the cut the look's (read only).

```
python3 pipeline/generated/boardwalk/thread_sheet.py --out <a folder git ignores>
```

- The sheet has the size and the boxes of the first, so the cards of the meshes fit it; it has strand only where the first has it.
- Colour: every texel 1.6 times as large (8 bits, sRGB). MEASURED: the strand's middle colour 82, 82, 77 to 131, 130, 123.
- Cut-out: a hank is combed into threads, four of every seven strand texels kept; a loose thread of the sprig is kept whole. MEASURED: middle level run of strand 7 to 4 texels, three quarters under 26 to 7, strand's share of the sheet 0.264 to 0.157.
- Two runs on this machine give the same bytes (sha256 `4a492b5bceb6b9b27dfcb2dc9d8ff43b6df639ea0956cb72718fecd808e66591`; numpy 2.5.5, scipy 1.18.1, Pillow 13.0.0). UNKNOWN: whether another machine gives them.
- It is worn only by the files that name it under their own name in `mapsByFile` of `public/models/boardwalk/models.json`: the trunks of the crossing and of the landing. The first sheet, the boardwalk's own tress and the gate's sheet are as they were.
- Two rules were tried on the sheet alone and not kept: each level run narrowed about its middle (level bars where a hank has holes) and each hank narrowed by a share of its own thickness (round holes).
- Take 181 (Dec 12, 2026, 8:30 AM MT, clock; the deputy's note n4540): the row keeps five of every seven strand texels in threads 2.4 wide, because take 180's threads read as a haze from the crossing's camera. MEASURED: middle level run of strand 7 to 6 texels, three quarters under 26 to 12, strand's share of the sheet 0.264 to 0.193; the colour as in take 180. The figures and the sum of the bullets above are take 180's; take 181's file has sha256 `c79e27674365ea64bc0a7b825d29c9f7b54fe91d6c6b3ed5f5e3fa4e0284861a` (two runs on this machine give these bytes).

## What is not known

- UNKNOWN: whether a second run of `sheets.py` on another machine gives the same bytes (the resampling and the blur are those of the libraries named above).
- The change of format loses any content credentials block the generated pictures carry: a made sheet is new pixels. The generated pictures themselves are kept here as they came. That the sheets are made out of generated pictures is said in their rows in `ASSETS.md` and in `models.json` (`from`, `reads`).
- A colour sheet holds the shading the picture came with (the furrows are dark in it). The look's rule asks for a surface's own colour with no light in it; how far that matters under the world's light is the look's to judge.
