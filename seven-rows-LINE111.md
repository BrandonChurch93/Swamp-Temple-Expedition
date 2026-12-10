# The seven rows against the last sentence of kit/03-METHOD.md line 111

Far, for the deputy's note n3636, point 1. Written 7:42 PM MT, Dec 9. Readers only: no row flipped, no file of main or of a unit changed, no build, no bake, no draw, no picture opened. Everything is read on origin/main `c660244ee67ab714d3723d1e72ac1d666c672296` through git.

The sentence, word for word: "Then sculpted detail by script (bark ridges, rot, block joints, chipped edges, carved relief), baked to height and normal maps at the size the pictures show it."

I read four things in it: (a) detail sculpted by script; (b) a baked height map; (c) a baked normal map; (d) at the size the pictures show it.

## In short

- (b) and (c), MEASURED: none of the seven files holds a height map or a normal map, in neither of the two homes the look reads one from.
- (a), MEASURED: each file holds detail made by script in its shape (its triangles), in the measure the table gives; none of it is baked to a map.
- (d), UNKNOWN for all seven: nothing was measured against a picture.
- So none of the seven holds the sentence in full. MEASURED too: the same holds for every model file of the two rooms (106 of the flooded room, 50 of the side room, their rough folders counted), the rows beside the seven that read built among them. This measure does not part the seven from their neighbours.

## The two homes of a map, and what was found there

STATED by `src/world/maps.ts`, lines 1 to 19 (read on main): a tiling sheet lies "beside the models, in the folder of the model's own file, listed in that folder's table … under `maps[<the name of the mesh's material>]`" (colour, normal, height, each a PNG); "A map that is baked to a model's own unwrap and cannot tile (a sculpted head) stays inside the model's file".

MEASURED (`out/work/seven/glb-read.py`, a reader of each file's own JSON and buffers; a short reader over both folders):

| where | flooded | sideroom |
|---|---|---|
| the table's `maps` (`public/models/<unit>/models.json`) | `{}` | `{}` |
| PNG files in the folder | 0 | 0 |
| model files that hold an image or a texture | 0 of 106 | 0 of 50 |
| model files whose material has a `normalTexture` slot | 0 of 106 | 0 of 50 |

For scale, the same reader over the other folders of `public/models` on main: causeway 59 of 60 files with a `normalTexture`; boardwalk's table names 7 materials, 5 with a normal and 5 with a height sheet; hands 2 files with a `normalTexture`, 3 materials with a height sheet; alligator 1 material with both; gate, heart, roots, escape and spider: none.

## Row by row

Each file: one generator ("Khronos glTF Blender I/O v4.5.51"), no extension, no extras, 0 images, 0 textures; bytes, triangles and sha256 equal its row of the unit's `models.json` (MEASURED). The shape's figures are from `out/work/seven/geom.py`: pieces are the parts of the mesh that share no point; the edge is the median length of a triangle's edge; "off axis" is the share of the surface that lies more than 5 degrees off every axis of the layout (a plain box has 0).

| row | file | pieces | triangles | per m² | median edge | off axis | `_TONE` values | (a) detail by script, in the shape | (b) height map | (c) normal map | (d) at the pictures' size |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `flooded.wading-ledge-landing-at-the-foot-of-the-stair` | 55,980 B, `4bff7615a3db` | 10 | 910 | 16 | 0.292 m | 8.0% | 350 | MEASURED: ten laid stones with joints between them, worn and chipped edges; no finer skin | MEASURED: none | MEASURED: none | UNKNOWN |
| `flooded.sunken-plank` | 10,392 B, `8c5051fc8a62` | 1 | 162 | 250 | 0.048 m | 7.7% | 69 | MEASURED: one worn block; the script has no step of its own for wood (grain, rot) | MEASURED: none | MEASURED: none | UNKNOWN |
| `flooded.pale-roots-on-the-floor-under-the-water` | 117,588 B, `bebf15fa3938` | 15 | 2,520 | 1,369 | 0.055 m | 71.0% | none | MEASURED: fifteen tapering strands of six sides that wander and fork; no step for bark ridges in the lines read | MEASURED: none | MEASURED: none | UNKNOWN |
| `flooded.sunken-head-pitted-on-its-side` | 465,268 B, `c5a95adf4e7d` | 128 | 10,440 | 5,762 | 0.021 m | 94.6% | none | MEASURED: a carved relief, worn and pitted in the shape, with fern on it as a second mesh | MEASURED: none | MEASURED: none | UNKNOWN |
| `sideroom.side-passage-landing` | 168,464 B, `5df47baefcc7` | 2 | 4,138 | 470 | 0.017 m | 6.7% | 228 | MEASURED: laid stones, worn and chipped, with a fine cut skin | MEASURED: none | MEASURED: none | UNKNOWN |
| `sideroom.side-passage-step-up-3` | 19,160 B, `1ce4417b2e78` | 2 | 356 | 99 | 0.137 m | 4.7% | 106 | MEASURED: laid stones, worn and chipped; the fine skin is not in it | MEASURED: none | MEASURED: none | UNKNOWN |
| `sideroom.side-passage-step-up-4` | 723,036 B, `1103a2941c75` | 3 | 18,964 | 3,887 | 0.017 m | 7.0% | 376 | MEASURED: laid stones, worn and chipped, with a fine cut skin | MEASURED: none | MEASURED: none | UNKNOWN |

What the words in column (a) rest on, STATED by the scripts at the commits my paper of the eight rows names (read through git on `agent/walk-rooms-bake`):

- The stone (both landings, both steps): `pipeline/blender/roots/build.py`, `block`, lines 82 to 87, the same words at `309039df` and at `8a3c43c1` (compared by diff): "One stone: a box with worn edges, its faces worn in and out by a field of its place, a corner knocked off here and there, an edge broken away on a few." The fine skin: line 115 at `8a3c43c1` ("take 30 of the side room: the skin is cut into the faces that are seen alone").
- The plank: `pipeline/blender/flooded/build.py` at `309039df`, lines 101 to 103: "one worn block each: the sunken plank, the broken piece of stone", made by the stone's `block`.
- The pale roots: the same file at `745f6c6e`, lines 79 to 100: "strands that lie on it along the box's long way, wander, thin out and fork", each a taper.
- The pitted head: the same file at `c06b9108`, line 188 ("a carved head …: a relief") and line 238 ("the stone worn in and out, and pitted where the field runs high").

## The neighbours that read built, by the same reader

| row (reads built on main) | pieces | triangles | per m² | median edge | off axis |
|---|---|---|---|---|---|
| `sideroom.side-passage-step-up-1` | 2 | 254 | 121 | 0.136 m | 6.4% |
| `sideroom.side-passage-step-up-2` | 3 | 456 | 143 | 0.129 m | 8.3% |
| `sideroom.side-passage-step-up-5` | 2 | 16,956 | 3,356 | 0.017 m | 5.5% |
| `sideroom.side-passage-step-up-6` | 3 | 24,480 | 3,762 | 0.017 m | 6.8% |
| `flooded.wading-ledge-along-the-right-wall` | 13 | 1,258 | 18 | 0.263 m | 7.5% |
| `flooded.wading-ledge-in-front-of-the-back-wall` | 16 | 1,342 | 19 | 0.260 m | 8.1% |
| `flooded.wading-ledge-back-ledge-widened-at-the-left-end-to-the-side-doorway` | 5 | 428 | 17 | 0.274 m | 5.5% |
| `flooded.sunken-boulder-or-broken-piece` | 141 | 8,120 | 4,541 | 0.028 m | 91.2% |
| `flooded.sunken-head-toppled-wrapped-in-roots` | 322 | 90,236 | 17,697 | 0.009 m | 89.7% |

MEASURED: step 3 stands with the built steps 1 and 2, step 4 with the built steps 5 and 6, the landing of the flooded room with its three built ledges. Why steps 1 to 3 carry no fine skin and 4 to 6 do: UNKNOWN from these reads.

## What the draw puts where no map lies

STATED by the code on main, not judged here: where no sheet is bound the look lays its own made grain (`src/world/maps.ts`, lines 18 and 19); a file whose mesh carries `_TONE` gets no drawn courses, "its joints are the maker's" (`src/world/surfaces.ts`, lines 1089 to 1095). MEASURED: five of the seven carry `_TONE`; the pale roots and the pitted head carry none. The line after 111 in the kit (112) speaks of the surfaces' maps and of patterns written in code; what it means for these files is not mine to rule.

## Not done, and why

No map was baked: no bake is asked, and polish on a made part is stopped (n3311). Nothing was compared with a picture, so (d) stays UNKNOWN; it needs a draw, and none is asked. The door (`gate.round-stone-door`) is not in this paper (n3636, point 3).

## To make the figures again

`python3 out/work/seven/glb-read.py origin/main <file> …` and `python3 out/work/seven/geom.py origin/main <file> …` in the repo; both read through `git show` and write nothing. Copies of both lie beside this paper, in the folder `seven/`.
