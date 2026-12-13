# Boardwalk: the cut ends of the thick strands hollowed and torn at the rim (a try)

No kit sentence is bent and no test on main or of the rounds before is changed (MEASURED: tests changed by additions only, three added at the end of src/scenes/boardwalk/weather.test.ts). Nothing here needs the lead's ruling beyond the try itself. Said first and plainly: this round changes no pixel of the judged view boardwalk.test; it is seen in boardwalk.look alone.

Written 9:29 PM MT, Dec 12. Head of agent/boardwalk-quality: 8b0d0dc21c032cf42d4da212ad49a58be0be9fff (MEASURED by git ls-remote). Base: main 8f77a8ff6e78805de4325f560918f555af3e98d4 (the newer main bd5306b05 is not merged, by n4752).

## The fault taken

Of boardwalk.look beside its picture (STATED, n4726): the cut ends are "bright saturated orange spiky tufts". In the file as laid every cut end of bare wood is a flat cap, and the thick ones stand full of pegs: a bright pompom. The picture's ends are hollow and dark within, with a ragged ring of torn fibre at the rim. Allowed as a try by n4799.

## What changed, in ten lines

1. pipeline/blender/boardwalk/splinter_ends.py with splinter_ends.json (take 1, seed 2012; no bpy, no bake run; this unit's own step). It reads vine-curtain-across-the-boardwalk.cut.glb as the bake laid it (by its sha256, refused otherwise) and draws anew the shapes of bare wood (cut-vine-wood) of the hung and the fallen strands. The chips are left as laid.
2. Each flat cap at least 24 mm wide becomes a hollow from its laid rim into the strand, 0.85 to 1.25 of the radius deep, darker row by row to its deepest place (a tone a point, `_TONE`, 0.42 at the rim to 0.05; the look's open mask falls with it).
3. The bake's pegs come out (995). The ends of 25 mm radius and over that wore pegs wear torn fibres at the rim instead (890 on 14 ends): three-sided, narrowing to the tip, unlike in length, lean and tone, four in ten dark as torn bark, none paler than the surface's own colour.
4. 32 of the file's 266 shapes drawn anew, 37 ends. The other 234 read the bytes they read: the step compares every list of each before and after (sha256 of their sums in order 8e744aec…f980f1). Every node, surface and name is as laid, so what the scene swings, drops and lets lie is as it was (MEASURED by the step; moves and swings tests green).
5. The file written: 116,732 triangles (108,210 laid), 8,286,016 bytes (8,748,652 laid: smaller, because the laid file shared 36 lists between shapes and kept stretches no shape reads), sha256 85a2ca17c61bd05d61a3d3b1c2888dd119d6d21901a98a54e8285138564d88b2. Run twice: the same bytes. Run on its own output: it refuses (MEASURED). The step's print: step-print.txt.
6. The row of public/models/boardwalk/models.json for that file (triangles, bytes), by the step's own --table. No sheet, no surface, no row of maps, no row of the look.
7. Three tests added (describe "the cut ends of the thick strands, hollowed and torn at the rim"): the file marked, 395 nodes and 266 shapes as laid, no chip and no other surface toned, as the table has it; every end hollow (deep under its rim, the wall's faces looking to the middle line and out of the end, darker row by row, and into the strand by the strand's own bark); the thick ends torn (whole fibres, each narrowing, feet at the rim, ragged in length and tone, in bounds). With the laid file put back all three fail (MEASURED; the file was then restored).
8. A fault of my own found by the second test before the commit and mended: on seven thin ends the first draft told the way into the strand from the rim's own ring alone and turned the hollow outward. The step now reads the bark beyond the rim's ring; all 37 go in (MEASURED: the least is 1.16 of the radius that way).
9. Lines appended at the end of pipeline/blender/boardwalk/RECIPE.md and one row added to ASSETS.md. parts/PARTS.json by npm run parts, a commit of its own; counted by name: 19 sums changed of 1,343, the sum of public/models/boardwalk/models.json under the same 18 parts of the boardwalk as the round before and the sum of the cut file under boardwalk.vine-curtain-across-the-boardwalk. No other row.
10. Not touched (MEASURED by git diff against the round before, which names seven files: the step and its numbers, RECIPE.md, ASSETS.md, the table, the cut file, the test file; then PARTS.json): world/layout.json, config/, src/world/, src/core/, src/walk/, src/creatures/, tools/, kit/, references/, every other unit's folder, the look's rows, the vine's 0.5 m aside, the part's name.

Commits: 73e9b548 the ends; 8b0d0dc2 the register.

## Tests (MEASURED, one file at a time)

tsc: 0 errors. weather 30 (27 before, 3 added), boardwalk models 20, boardwalk 9, far-end 2, moves 6, swings 4, crossing models 9, crossing 6, landing models 7, near 5, near-held 3, near-waters 16, surfaces 71, maps 21, hostcheck 18: all passed. Not run, as the brief has it: the whole-world page tests, npm run gate, the whole npm test, the sound's tests.

## The stills

Folder boardwalk-quality/read/elm/ on this branch: two single stills, unmarked, each as x.jpg (quality 92), x.png as drawn and x.record.json, the draw's own record, unedited. Both at the preview tier, 1280 by 720, seed 1936, tick 479, by the view's own command, drawn on the clean head (commitDirty false, changed false). Which is which goes to the deputy alone. The round before and main, for the same views, are singles of boardwalk-quality/read/dune/ and boardwalk-quality/read/cedar/ (not copied again, to spare the disk).

## Counts (MEASURED by code; masks from the scene into empty arrays, never drawn onto a picture)

The eight views at the rough tier (the pictures are preview; the counts stay at rough as n4673 allows):

| view | against main | against the round before |
|---|---|---|
| boardwalk.test | 243,176 | 0 |
| landing.test | 67,657 | 0 |
| crossing.test | 10,722 | 0 |
| causeway.test | 0 | 0 |
| gate.test | 0 | 0 |
| logrun.test | 0 | 0 |
| roots.test | 0 | 0 |
| heart.test | 0 | 0 |

With the light alone (rough), against the round before: landing.test 0; crossing.test 0.

At preview, against the round before, in parts (n4646). The thing is the 32 shapes of bare wood drawn anew together with the same nodes' shapes as they were laid (the caps and pegs that went), at the rest the file holds, through the view's camera without what stands before them, grown by 2 pixels; the mirror is the same about the water's level:

| view | differing | the bare ends | their image in the water | neither |
|---|---|---|---|---|
| boardwalk.test | 0 (the drawn PNG is byte for byte the round before's) | 0 | 0 | 0 |
| boardwalk.look | 10,507 | 10,507 (over 8 levels: 10,011), x 0-1279, y 47-719 | 0 | 0 |
| crossing.test | 0 | 0 | 0 | 0 |
| landing.test | 0 | 0 | 0 | 0 |

So no other unit's view changes at either tier, and in boardwalk.look nothing changes outside the ends themselves. The ends have no image in the water in that frame (the mirror's mask is 0 pixels there). In landing.test the ends' place lies inside the frame (745 pixels of mask) and no pixel differs: at that view's tick the curtain is drawn whole, from the other file. The print: count-print.txt.

Against main at preview: boardwalk.test 257,675; boardwalk.look 269,330.

## The frame's cost, by the tier's own record (MEASURED)

| view, tier | draw calls before, after | triangles before, after | seconds before, after |
|---|---|---|---|
| boardwalk.test, preview | 3,947, 3,947 | 41,381,639, 41,390,161 | 103.4, 99.8 |
| boardwalk.look, preview | 4,299, 4,295 | 41,697,055, 41,713,097 | 124.1, 121.2 |
| boardwalk.test, rough | 1,508, 1,508 | 7,293,821, 7,302,343 | 60.5, 63.1 |
| crossing.test, preview | 3,746, 3,746 | 40,442,775, 40,451,297 | 114.0, 112.5 |
| landing.test, preview | 4,155, 4,155 | 43,536,321, 43,536,321 | 114.9, 128.8 |

Before is the round before; after is this head. 8,522 triangles more in the file (two in ten thousand of a preview frame); four draw calls fewer in boardwalk.look, why UNKNOWN (not looked into). The seconds move by ten or twenty either way between draws on this machine.

## Hosted bytes under public/ (MEASURED by git's trees)

main 533,085,252; the round before 540,753,727; this head 540,291,091. This round takes 462,636 off; the branch stands at +7,205,839 against main.

## What is still apart from the approved picture, seen by eye (not a score)

The fibres are still more orange than the picture's brown: their colour is the look's row for cut-vine-wood under the sun, and the tone can only darken it. The hung stubs are seen from the side in this view, so they show a torn skirt and little of the hollow; the picture shows its stubs from a little below. The hollow of the length on the deck reads as a funnel with streaks to a point; the picture's is an uneven dark hole. The chips on the deck ("like confetti") are as they were: not taken this round.

## Files here

split10.py and count10.py (the counts in parts), count-print.txt, step-print.txt; with viewmask.py and glbinfo.py of round-6.
