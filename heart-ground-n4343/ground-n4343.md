# The ground at the pedestal's foot in the frame of heart.test: what it holds now (note n4343, point 2)

WHO: hero_second_builder. Main at `4bf39c647`. By code, no build, no draw: the made files as they stand, cast
through the layout's camera S12 of area 8 (`ground.py`, `ground-4bf39c647.txt`), and the still of main that
stands from the last step (`ground-still.py`, `ground-still-4bf39c647.txt`). Nothing is changed anywhere.

## What the ground holds (MEASURED)

| Part (row of `parts/PARTS.json`, unit heart) | File | Joined pieces | In the frame |
|---|---|---|---|
| `heart.chamber-paving`, stone | `public/models/heart/stone/chamber-paving.glb` | 243 | 142 |
| the same file, surface `leaf-litter` | the same | 5,199 leaves and twigs | 3,633 |
| `heart.stepping-slabs-in-front-of-the-altar`, stone | `stepping-slabs-in-front-of-the-altar.glb` | 5 | 5 |
| the same file, surface `leaf-litter` | the same | 152 | 152 |
| `heart.ferns-on-the-paving` | `ferns-on-the-paving.glb` | 50 | 42 |
| `heart.thick-root-across-the-altar-front` | `thick-root-across-the-altar-front.glb` | 3 | 3 |
| `heart.roots-of-the-tree-down-its-trunk-and-over-the-altar` | its glb | 31 | 31 |

- Whose: all far's. Rows say `by: script`, `pipeline/blender/heart/stone.py` on `agent/scenes-far-bake`; drawn by
  `src/scenes/heart/stone.ts`. The leaves have no row of their own: they lie in the floors' own files (far's
  report, `src/scenes/gate/REPORT-stone.md` line 208, STATED there: "no row is added"). The rough set holds them too.
- Slabs: of the paving's 142 pieces in the frame 52 lean more than 2 degrees and 25 more than 5 (most 21.8;
  median 1.58); tops y -1.133..-0.989. Stepping slabs: 5 pieces (layout: "About 6"), 2 lean more than 2 degrees.
- Leaves in the frame: cast, they cover 116,233 of the floor's 420,984 pixels (38.1 percent; things standing
  before the floor not taken off). A leaf is about 0.11 m across (median), 0.4 to 1.3 cm high.
- How they read on the still that stands: a leaf pixel is 2.54 of 255 darker than the stone within 7 px of it
  (red -0.88, blue -4.21). Leaf pixels darker than their stone by more than 8: 32.2 percent; the stone's own
  pixels by the same measure: 20.8 percent. So the leaves are there and do not read as leaves.
- S12, rows 600..719: 13.8 percent of the pixels are redder than green by a quarter and lighter than 50, mean
  colour 131 98 52 (light 102); the rest of those rows 68 63 37 (light 62). The build: 1.7 percent.

## What layout says of that floor

Area 8: "Floor y -1.0, 0.2 above the water level (CHOSEN)" (the layout's own words). "Chamber paving", floor,
y -1.30..-1.00, CHOSEN, "Slabs 0.5 to 1.0". "Stepping slabs in front of the altar", y -1.00..-0.94, z -45.60..-44.40,
ESTIMATED, "About 6 slabs". Layout has no word of leaves, of broken or leaning slabs, or of earth.
`world/inventory.json`, area 8: "Fallen leaves on the paving", many; "Roots over the altar and the paving",
about 15; effect "Fallen leaves and the puddle's reflection", in front of the altar.

## Reads against (named, not settled)

The note says the ground reads as clean flat slabs on bare earth. By file the floor holds 5,351 leaves and twigs
and 25 slabs that lean more than 5 degrees in this frame. By the still they do not read: the leaves stand within
2.5 of 255 of their stone. Their colour is the look's row `leaf-litter` of `config/look.json` (0.085, 0.058,
0.034), not mine and not far's. Near's report says the same of the deck (`src/scenes/REPORT-near.md` line 660:
leaves that wear `leaf-litter` were "no nearer the picture").

## The mend as I would make it, and what it needs first

- A part of my own, `heart.fallen-leaves-at-the-foot-of-the-altar`: one made file of leaves written by a plain
  script (no Blender), its own table, `src/scenes/heart/leaves.ts`, its own test, its own row.
- Lines in far's `src/scenes/heart/draw.ts`, two: one import (`import { leavesOf } from './leaves.ts';`), and the
  return line gains `...leavesOf(world.sources, downM)` at its end. And one row added to `src/scenes/heart/parts.json`.
- A made file names its surface by a row of the look. The only row for dead leaves is `leaf-litter`: leaves of
  mine in it would read as far's do. So the mend needs one of: a new row of the look for lit fallen leaves
  (look's to write, an ask); or a row that stands, named for something else (`leafy-door-vines`, 0.17, 0.11,
  0.065, twice as light), which bends that row's name; or no new part and the row `leaf-litter` made lighter by
  look, which makes far's 5,351 leaves read and changes every unit that wears it.
- Disk: the made file under 1 MB; each build writes 342 MB over the one dist (net nothing); two stills 3 MB;
  the report 4 MB. It fits: 668 MB free, about 660 after.
