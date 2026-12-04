# The stone and the roots of the hall of roots: how its files are made again

Written Dec 3, 2026, 6:55 PM MT, by `scenes_far_builder`; brought to take 15 and its two sets on Dec 3, 2026, 9:14 PM MT, to take 24 on Dec 4, 2026, 12:17 AM MT, to take 25 on Dec 4, 2026, 1:26 AM MT, and to take 26 on Dec 4, 2026, 3:23 AM MT. `kit/06-ASSETS.md`, Built assets, Recipes: "The script is the recipe."

The made files lie in `public/models/roots/` with their table `models.json` (the config's `units.roots.build.models`), with a row in `ASSETS.md`. They are take 28 of the hall, in two sets from one run (the lead's note of Dec 3, 2026, 8:44 PM MT, point 3): the full set in that folder, and a smaller one for the tier `rough` in `public/models/roots/rough/` with its own `models.json` (the config's `units.roots.build.files`). The page draws them, on the lead's word of Dec 3, 2026, 11:53 PM MT (note n2150, point 1): `src/scenes/roots/draw.ts` hands in each thing of the layout that has a made file as that file, in the place of its grey stand-ins, and each part of the dressing as its file (`src/scenes/roots/dressing.ts`). Every thing of the layout has a made file now; one that had none would stay a grey stand-in.

## Where the script lies

The script imports `bpy`, so it is not on this branch. It lies on the branch `agent/scenes-far-bake`, which is never merged into `main`:

- branch `agent/scenes-far-bake`, commit `453e2bb6` (take 31, handed in Dec 4, 2026, 5:26 AM MT: the pale mushrooms, a new part; the script holds its file out of the set, in `held/`, while the look file holds no surface `pale-fungus`, and writes it into the set once it does). Before it, commit `06037500` (take 30, handed in Dec 4, 2026, 4:52 AM MT: the paving laid in rows across the hall, narrower joints, cracked stones). A second run of the same script may write a file that differs from the first run's in the last bits of a tangent (MEASURED once on `webs-across-the-far-end.glb` of take 28: two bytes; and once more on a later run: three bytes; cause UNKNOWN); the file in git is the file, and the sha256 in its table is the first run's (the lead's note n2370, point 2). Before it, commit `94aa98d0` (take 29, handed in Dec 4, 2026, 4:16 AM MT: the webs' anchor threads hang in a curve, thinner and fewer). Before it, commit `2dc7ab22` (the second part of take 28, handed in Dec 4, 2026, 3:44 AM MT: the roots through the far hole hang clear of its round rim's stones; the lead's note n2330, point 2; the webs' files stay those of `284fcbe5`, since a second run writes one tangent of the far webs' file with other bytes). Before it, commit `284fcbe5` (take 28, handed in Dec 4, 2026, 3:37 AM MT: take 27 with a cover on the gauze of both webs and of the veil, denser along its strands than between them and nothing at the torn edge, baked as the fourth value of `COLOR_0` for the look to read; the lead's note n2310, point 5). Before it, commit `53a9f33a` (take 27, handed in Dec 4, 2026, 3:33 AM MT: take 26 with the rim of the hole in the roof above the webs laid round, its stones standing into the hole as far as the oval that touches its four sides, inside the void's own box only; the lead's note n2290, point 1 (ii)). Before it, commit `03150114` (take 26: take 25 with the torn edge of both webs' gauze cut on the slant through its cells, and, new, the veil of web under the hole in the roof above the webs, as dressing). Before it, commit `aedaf530` (take 25: take 24 and, new, the murals on the right wall as three carved stones and the web sheets on the left wall; the working look's shaft reads its direction from `config/look.json`). Before it, commit `718e6625` (take 24: the two sets; the webs across the far end; an arched head and broken jambs at the way on behind them, broken edges round the two roof holes and roots hanging through them, as dressing)
- `pipeline/blender/roots/build.py`: the script
- `pipeline/blender/roots/shapes.json`: every shape number the script uses, each the build's starting number; no key of the config holds them

## What it reads

`config/showcase.json` (the seed, the path of the layout, the views) and `world/layout.json` (the hall's area: its solids, its openings, its path; for a working render the camera of the view asked for)., `world/inventory.json` (the names of the materials; the count of leaves in the webs) and, for the working render alone, `config/look.json` (the moss colour; the direction of the gap's light, which is the look's number). It opens no picture.

## The command

Blender 4.5.17 LTS for Linux (`blender-4.5.17-linux-x64.tar.xz`), unpacked outside the repo. On the bake branch:

```
blender -b --python pipeline/blender/roots/build.py -- --out <folder>
```

`--render <png> --view <a view of the config>` adds a plain working render at that view's camera, for a working look only.

One run writes both sets: the full set into `<folder>`, the smaller one into `<folder>/rough`, each with its table. The tiers and what each thins (sides, segments, the thin strands merged) stand in `shapes.json` under `tiers`.

MEASURED for take 15 (Dec 3, 2026, 9:04 PM MT): two runs on one machine wrote the same bytes of all 34 models of its smaller set. MEASURED for take 24 (Dec 4, 2026, 1:23 AM MT): the run that made take 25 wrote the same bytes of all 42 files of take 24, in both sets. MEASURED for take 25 (Dec 4, 2026, 3:23 AM MT): the run that made take 26 wrote the same bytes of its other 42 files, the murals among them, in both sets. The three files made anew for take 26 (the two webs' files and the veil) were made once: whether a second run writes the same bytes of them is UNKNOWN. Each table holds each file's sha256.

## What it writes

- `models.json`: the table. Each file with its part, its material names, its triangles, its bytes and its sha256; `maps`, empty (no file has a map); `triangles`, their sum; `dressing`, for each part of the dressing the layout's solid it lies against and its box as built, in the frame of `world/layout.json`; `stone`, how many blocks, roots, strands and pieces of litter were laid.
- 32 files for things of the layout, one for each: the webs across the far end, whole, gauze in layers whose torn edge is cut on the slant through the cells it crosses; the web sheets on the left wall, the same gauze and threads inside the layout's box; the murals on the right wall, three carved stones inside the layout's box (ripple rings; a disc over a crescent left standing in a sunk field; a plain block), with no paint: the look file holds no surface for the inventory's paint; the walls, the vault's courses, the piers and the floor's slabs, each laid up of blocks inside its own box, a hole of the layout left open; the three curtains of hanging roots as they hang uncut, each inside its own solid; the roots that sprawl over the floor, laid by addendum 014, rule 5, from the foot of the left wall's roots to about x -0.1 at z -16.2, outside the layout's box in part (the box stays in the layout, and the walk reads the layout's box as before); the litter on the floor's slabs.
- 13 files for the hall's dressing, which are no things of the layout. One on the lead's ruling of Dec 4, 2026, 2:31 AM MT (note n2290, point 1 (i)): a veil of web, torn and open, from the rim of the hole in the roof above the webs down to the top of the webs' box, open behind, held inside the air between the stones beside the hole. Seven on the lead's ruling of Dec 3, 2026, 9:48 PM MT (note n2100, point 1): an arched head and two broken jambs at the way on behind the webs, a broken edge round each of the two roof holes, roots hanging through each hole; they stand past the hall's bounds in part, in and about the openings the table names for them. Five on the manager's ruling of Dec 3, 2026, 6:21 PM MT: strands down the left and the right wall face, strands twisting into one trunk at the pier, clinging roots on the left wall, loose strands before the pier. They carry no state, are never cut and stop nobody.
- The smaller set holds the same 45 files under the same names, each thing in the same place.
- Every file is binary glTF 2.0, in the frame of `world/layout.json`, metres, +y up, standing at its place with no pose.

## What these files are not

Shapes with no surface of their own: the surfaces, the light and the mist are `look_builder`'s. They are not judged. What a hand does to the roots is the unit's system's and is in no file. No point and no solid of the layout moves.
