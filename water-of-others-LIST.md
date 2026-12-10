# Sheets of water of another part of the world in far's lists (n3650 point 2; a list by code)

Written 8:44 PM MT, Dec 9. Far (scenes_far_builder). A list only: nothing changed, nothing drawn, no picture opened.

**How it was read.** File and line: by `git show` and `git grep` on main c660244ee67ab714d3723d1e72ac1d666c672296 (MEASURED). The lists themselves: by a scratch reader of mine run by vitest 4.1.12 (`out/work/water/list.test.ts`, `swamp.test.ts`, ignored by git) that draws each unit's list at the 53 states of the route (`wayStates()`, `drawn(unit, stateIn(unit, state))` of `tests/scenes/checks.ts`) and keeps every stand-in whose shape is of kind water; it ran on agent/scenes-far-flag fa3cf6b99 (main c660244ee plus engine's flag commit and my flag commits: 12 files, of which none is a file named below), since no tree of mine stands on main itself (MEASURED there, STATED for main). A sheet's owner is the unit its part id begins with; where it lies is its outline against each area's box (`boundsOf(areaOf(sources, unit))`).

**The answer in one line.** No list of mine holds a sheet under a part id of another unit, and none holds a water thing of the layout from outside its own area. Two sheets of the escape's OWN parts lie over other units' areas; they are named below because look's question may mean them.

| scene | sheets of water in its list (53 route states) | part id | whose | put in the list at (main) | of another part of the world? |
|---|---|---|---|---|---|
| roots | none (0 in 53 lists) | | | `roots/draw.ts` 13 (`goneDrawing`) | none |
| flooded | 1, in 53 of 53 | `flooded.water-of-the-flooded-room` | flooded (far) | `flooded/draw.ts` 19 (`drawThings`; the sheet's shape at `logrun/blockout.ts` 144) | no: own part, inside own area |
| sideroom | 1, in 53 of 53 | `sideroom.water-in-the-side-passage` | sideroom (far) | `sideroom/draw.ts` 10 (`goneDrawing`: `logrun/takes.ts` 247, 252, 230; `logrun/blockout.ts` 144) | no: own part, inside own area |
| heart | 2, each in 53 of 53 | `heart.water-at-the-foot-of-the-steps`, `heart.puddle-in-front-of-the-altar` | heart (far) | `heart/draw.ts` 21 (`goneDrawing`, as the side room) | no: own parts, inside own area |
| escape | 1, in 8 of 53 | `escape.the-rising-water` | escape (far) | `escape/draw.ts` 27, joined to the list at 52 | own part; ONE sheet, x -8.30 to 5.60, z -52.20 to -1.00, which lies over the boxes of gate, logrun, roots, flooded, sideroom, heart and spider |
| escape | 0 in the 53 route states; 5 pieces once the temple is down (`sink.downM` over 0) | `escape.the-swamp-over-the-temple`, pieces named `logrun`, `roots`, `flooded`, `sideroom`, `heart` | escape (far) | `escape/sinking.ts` 158 (`swampOver`), joined at `escape/draw.ts` 52 | own part; each piece is one sheet over the box of the unit it is named by (the five units that go down whole, `sinkingOf(world).whole`) |
| the gate's stone files | none: `gate/stone.ts` hands in model files only | | | | none |
| gate (the list my stone files are drawn in; `gate/draw.ts` is near's) | 2, each in 53 of 53 | `gate.water-round-the-forecourt-left`, `-right` | gate (near) | `gate/draw.ts` 85 (`stillStandIns`: `src/scenes/standins.ts` 54 to 57, shape at 24) | no: the gate's own parts, inside its own area |

**Two things beside the list.** (1) The swamp's height is read from the layout's `water_level_y` of the route's areas outside the temple (`escape/sinking.ts` 138): a number of another area's water is read, no sheet of it is drawn. (2) The flooded room's list is passed through the escape's `lowered` (`flooded/draw.ts` 8 and 19): it lowers the room's own things when the temple goes down and adds no sheet.

**Not read:** the log run was not asked (near's folder; my reader finds 0 sheets in its 53 lists); the ticks of the kept take between the route's states were not drawn (the swamp's pieces are read from the code and from one call of `swampOver` with a sink of 1 m, not from a state of the take).
