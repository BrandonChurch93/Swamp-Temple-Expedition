# Proof pair for `causeway.bed-beside-the-causeway` (note n3336)

A branch that is never merged. Made by `hero_second_builder` on its own machine (4 cores, boot id `3a93277d`), Dec 9, 2026; the draw started 12:22:42 AM MT and its two stills ended 12:22:49 and 12:22:56 AM MT (the draw's own status file). 2,821 MB were free before and after.

## The pair

- `bed-357dbc1d-standins.png` with `bed-357dbc1d-standins.json`: the kit's stand-ins view.
- `bed-357dbc1d-ids.png` with `bed-357dbc1d-ids.json`: the kit's ids view.
- Both: `npm run still -- --scene world --take out/work/walk/bedeye-e.inner.json --frame 1100 --diagnostic <standins | ids> --tier preview --width 1280 --height 720 --out out/work/proof/bed-357dbc1d-<view>.png`, in a clean clone at `357dbc1d7eaa484babbc91efacff9452447d0369` with the page built from that head (the records say `commit` that head, `commitDirty` false). PNG, 1280 by 720, unmarked; neither was opened as a picture. No tracked file was changed for it: `git status` was empty before and after.

## The eye (a set eye, NOT his view)

- Where it stands: [6.498, -1.600, 20.008] in the world, in metres: at the bed's near edge (the bed's top is y -2.2, x -9 to 9, z 4 to 20 by `world/layout.json`, area 3, solid 12), 0.6 m over the bed's top and 0.39 m under the water sheet (y -1.21).
- Where it looks: toward smaller z (heading 0), 28 degrees down, along the bed on the right of the way; the capture's field of view (`formats.captureFovDegrees`, 70).
- How it is placed: the still tool has no flag that sets an eye, so the eye is the walker's own in a scratch take made for this proof alone (`bedeye-e.list.json`, played by `npm run walk -- --inputs`; its take is `bedeye-e.take.json`): from the preset `causeway` he walks to the foot of the flight, wades round to x 6.5 and on to the bed's edge (the walk stops him at z 20.008, feet at y -2.2), and lowers his head to 0.6 m over his feet, under the water. Frame 1100 is tick 2200. The walk's report: 0 set-backs, 0 refused, `headUnder` true.
- It is not his view: no kept take goes there, and a walker who stands upright has his eyes 0.65 m over the water there, from where the water sheet covers the bed (my forecast by rays: 0 of 4,608 points of the bed's top free from every camera of the layout and from his eyes over every path point).

## Counted (MEASURED by `count.py`, here; its output is `count.json`)

- The bed's own px in the ids view (the colour of its name, 236 143 79): 898,708 of 921,600.
- Flagged px in the stand-ins view (the mark 1.0 0.12 0.55 at any share of light): 0 in the whole frame; 0 among the bed's px.
- The stand-ins view holds two colours: 917,388 px of the built grey (77 77 77) and 4,212 px of black (nothing drawn). The ids view holds three: the bed, `causeway.head-platform-right-wing` (18,680 px) and black (4,212 px).

## Two earlier draws, not offered (kept on my machine alone)

- The same place looking 12 degrees down: the bed 598,885 px, 0 flagged among them; 140,437 flagged px above it, which are the water sheet seen from below (a stand-in part of its own).
- Looking 40 degrees down: all 921,600 px the bed, 0 flagged.
- One draw before those took no take (the file given held the take inside a wrapper; the page fell back to its start preset): thrown away.
