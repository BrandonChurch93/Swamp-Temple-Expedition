# n4552: the heart cut's pin, for the lead's reading

Written 8:43 AM MT, Dec 12, by the walk builder. MEASURED on this machine on main 1b9ffa497ae222e081f311b3d978131ecf45120b and on the head c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a (agent/walk-heart-cut), unless a line says READ or DERIVED. Nothing was built or changed; no commit; the branch is where it was. Nothing here is marked built.

## 1. The pin's lines, src/walk/person-coarse.test.ts 37 to 40 (READ by git show)

On main 1b9ffa497:

```
  ticks: 41158,
  inputs: 'b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42',
  calls: 'f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f',
  stood: '13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f',
```

On the head c82a2f2f2:

```
  ticks: 41394,
  inputs: 'a2103fc3ecbb6c3f38319eea358da1734bd8ec721d0ea6935a6db01bc01439bb',
  calls: '43e1249273814ca987003ca4ce46b88537d6f6ef81fe8909f9fe745c7607b319',
  stood: 'ccf626c164da21f554ae81b053da2d0fdf054b15f4b14603ac37766250cb2d37',
```

## 2. The take's length on each

npm run perform -- --take whole, then npm run take -- --file out/work/takes/whole.take.json, on each tree, word for word:

```
main: take: out/work/takes/whole.take.json: 41158 ticks, sum d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4
main: kept take: THE SAME: 41158 ticks, sum d38c3ac0fc85b9528ef8a1f5bd880befae784ef724decf4f6046765acea0e9e4, as tools/kept-take.json keeps it
head: take: out/work/takes/whole.take.json: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c
head: kept take: THE SAME: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c, as tools/kept-take.json keeps it
```

## 3. The first and the last tick that differ

The two lists of inputs (out/work/takes/whole.inputs.json of each tree) laid tick beside tick:
- Ticks 1 to 32,626: the same, input for input.
- First tick that differs: 32,627. Main asks a move (forward 0.01893, right 0.00339); the head asks none (0, 0).
- Last tick that differs: 41,158, the last of main's take. All 8,532 ticks from 32,627 to 41,158 differ, not one is the same; the head has 236 ticks more, 41,159 to 41,394. Laid 236 ticks apart from the end backward, not one tick is the same either.

## 4. Whether any tick after the heart moves, and with it any view

Every tick of the take after 32,626 moves (3 above). The world's answers after the heart, main and head (MEASURED on main 71d40e9cc and the mended 271a6c21e; the inputs are the same as here by the pin's sums): the idol taken 34,276 and 34,502; escape.altar:run 34,545 and 34,783; escape.heart:run 35,072 and 35,311; escape.flooded:run 36,069 and 36,305; the log run's gap 38,671 and 38,908; escape.away 40,499 and 40,736; the end 41,158 and 41,394.

No view moves, by code. READ: every view of config/showcase.json but whole.film has a state of a preset and a tick, and its note says the world is made anew from the preset, with the config's seed and no inputs, at that tick. None reads the take. MEASURED: for each of the 22 views with a state the world was made from its preset and stepped its ticks with the still inputs, on main and on the head; the sum of the whole state at the view's tick (the hands' slot in it), the sum of every event on the way, the blade's speed and the count of ticks read as swung are the same on both trees, line for line. On both the blade's speed is 0 at every tick on the way and no tick is read as swung.

| view | preset | tick | tick can move | what it shows can move | sum of the state, both trees |
|---|---|---|---|---|---|
| landing.test | start | 600 | no | no | c1958a859961275d |
| boardwalk.test | setback.boardwalk.end | 479 | no | no | 372f470427eeab58 |
| crossing.test | crossing | 0 | no | no | a39698fdc08ef4a5 |
| causeway.test | causeway | 0 | no | no | 978b64b397cef421 |
| gate.test | gate | 0 | no | no | 37b2f900f5d60758 |
| logrun.test | logrun | 135 | no | no | de13afdf2c04bd62 |
| roots.test | roots | 0 | no | no | 485c689a4270f72c |
| spider.test | roots.rears | 60 | no | no | 3b019ac24210c03d |
| flooded.test | flooded | 0 | no | no | 389653191c6b2012 |
| sideroom.test | sideroom | 0 | no | no | 12b4f43e7a7dfbbb |
| heart.test | heart | 0 | no | no | b66ebe7a729557a4 |
| escape.test | escape | 900 | no | no | db9a5a80049f66fb |
| alligator.test | setback.boardwalk.end | 479 | no | no | 372f470427eeab58 |
| hands.test | boardwalk | 0 | no | no | 03ff811ff81419a2 |

The other eight views with a state (boardwalk.look, crossing.walker, causeway.head, roots.walker, roots.murals, flooded.under, escape.walker, spider.walker): the same, each the same sum on both trees (escape.walker: preset escape, tick 900, as escape.test).
whole.film has no state: its camera is "the performer's take, cut as the film is cut". It follows the take, so what it draws after tick 32,626 moves. It is none of the fourteen; no film is rendered here.

The probe: out/work/scratch/zz-scratch-views.test.ts.txt on the walk builder's machine; never committed; its lines for both trees in out/work/scratch/n4552-views-{main,head}.txt.

## 5. The heart's light and lit air, the lantern's included

TRUE: the cut changes no term of light, shade or air. READ: git diff 1b9ffa497 c82a2f2f2 changes 9 files:
- src/hands/slot.ts: the speed of the blade's tip, read against the body that carries it (speedMps, from which swings is read).
- src/hands/systems.ts, line 124: hands the walker's part of the tick before to it.
- src/scenes/hands.ts: the hand's speed (mps), read the same way.
- src/walk/geometry.ts: two new functions, inRig and ownMoveM, sums of places only.
- src/walk/person-coarse.test.ts (the pin's four values), tests/walk/carried-tool-cuts-nothing.test.ts, tests/walk/carried-tool-step-stair-run-turn.test.ts, tests/QUICK-SET.txt (two lines), tools/kept-take.json (two values).
Searched in every added and removed line of the four src files for light, lantern, shade, shadow, air, fog, glow, emissi, lit, haze, beam, mist, colour, material, intensity: one hit, the word "stair" in a comment. No file of a scene's light, of the world's, of the lantern's or of the page's drawing is among the 9.
In the take, said so that nothing is left out: the lantern comes into his hand 199 ticks later (32,706 on main, 32,905 on the head), and the shape of the raised lantern (hands.light) touches once on main at 32,756 and not after tick 32,000 on the head (93 and 92 such touches in the whole take). That is where he stands and when, not a term of light.

## The lead's rule: what in the cut moves each of the 236 ticks

MEASURED on c82a2f2f2 with one file turned back to main 1b9ffa497, the take made by npm run perform each time:

| tree | ticks | the take's sum | sha256 of whole.inputs.json |
|---|---|---|---|
| main 1b9ffa497 | 41158 | d38c3ac0...acea0e9e4 | 806a7294c43fc5adedba6ad9a9ca90c2d9d63ec88768528a569dfe7880c9ffec |
| head, src/hands/slot.ts turned back | 41158 | d38c3ac0...acea0e9e4 | 806a7294c43fc5adedba6ad9a9ca90c2d9d63ec88768528a569dfe7880c9ffec |
| head, src/hands/systems.ts turned back | 41158 | d38c3ac0...acea0e9e4 | 806a7294c43fc5adedba6ad9a9ca90c2d9d63ec88768528a569dfe7880c9ffec |
| head, src/scenes/hands.ts turned back | 41394 | eeab9203...2124ca8c | 9b2012683382a66d52dfe4b1f64cc79bb7ce68b53f8421e7c956f61dadffb431 |
| head c82a2f2f2 | 41394 | eeab9203...2124ca8c | 9b2012683382a66d52dfe4b1f64cc79bb7ce68b53f8421e7c956f61dadffb431 |

So all 236 ticks move by src/hands/slot.ts with line 124 of src/hands/systems.ts, the cut itself; with either turned back the take is main's, byte for byte. src/scenes/hands.ts moves no tick. src/walk/geometry.ts only adds the two functions they call.

Where the 236 sit:
- The one answer of the world that differs before any input does: on main heart.altar:cut:roots falls at tick 32,590 with no stroke, by the blade his body carries as he walks up; on the head nothing is cut there. (Four swing touches counted by carrying on main, at 7,488, 28,400, 28,433 and 28,455, are gone on the head too; they changed no input.)
- 199 ticks: the stand and the stroke main never made. On main he is asked to walk on at 32,627. On the head he is asked no move from 32,627 to 32,825: he stands, lifts the main hand (1.343 m at 32,625 to its top, 1.551 m, at 32,730 in the inputs), strikes down (the hand's move from tick to tick, taken at 60 ticks a second, a rate NOT READ here, passes 1.5 m/s at 32,736 and is 2.56 at 32,738), the roots are cut at 32,738, and he is asked to walk on at 32,826. In both takes the lantern is in his hand 79 ticks after he walks on (32,706 and 32,905).
- +39 ticks between walking on and the escape's first run (1,918 ticks on main, 1,957 on the head; DERIVED). In it he walks 31 ticks in both, then stands 1,468 ticks on main and 1,514 on the head (+46), is asked one tick of a move, then stands 256 and 246 (-10); the other +3 lie in the rest.
- -1 through the escape to the look back from the boat (+238 at escape.altar:run, +237 at escape.away), -1 in the tail (659 ticks after the look back on main, 658 on the head).
- 199 + 39 - 1 - 1 = 236.
NOT READ to its end: why his stands and his way out take 39 more and 2 fewer after the stroke. READ, one line only: src/perform/performer.ts 441 draws the time of each reach from his seeded stream in turn (reachVary01); a stroke more would draw from it. NOT MEASURED that this is the cause. His code is not walk's.
