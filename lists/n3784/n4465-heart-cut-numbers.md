# n4465: the heart cut, its numbers commit (ASK 70)

Written 5:38 AM MT, Dec 12, by the walk builder. Nothing here is marked built or held by anyone but the runs named. A hand-in that changes what a standing test proves: the pinned take of `src/walk/person-coarse.test.ts`, by the lead's terms on ASK 70.

## The tree

- Branch `agent/walk-heart-cut`, pushed, fast-forward, never rebased, never forced.
- Head `0b8b83fbd981ef5abdd0d9d838a57ee2a1a0a3ed`: the numbers commit, by itself.
- Its parent `271a6c21ee534f6fcdbf7bca57ed83d81c3f4495`: main `71d40e9cc` merged into `5717a514c`. The wall end is out (no commit of `agent/walk-wall-end` or `agent/core-wall-end` is in it). `npx tsc --noEmit` rc 0 on the parent (MEASURED).
- Below: `1a1e43527` (5 cases), `55863b2e7` (the mend), `8d4c420f0`, `7558decfa` (11 cases), `5717a514c` (main `fb5b11846` merged).

## The numbers commit, 0b8b83fbd

One file, `src/walk/person-coarse.test.ts`, 4 lines out and 4 in (READ from `git diff --stat`), the four values of `AS_HE_WAS` at lines 37 to 40. No comment, no other line. The case at line 99 still pins one exact tick count and all three sums.

| | old, main since batch 175 | new |
|---|---|---|
| ticks | 41158 | 41394 |
| inputs | b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42 | a2103fc3ecbb6c3f38319eea358da1734bd8ec721d0ea6935a6db01bc01439bb |
| calls | f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f | 43e1249273814ca987003ca4ce46b88537d6f6ef81fe8909f9fe745c7607b319 |
| stood | 13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f | ccf626c164da21f554ae81b053da2d0fdf054b15f4b14603ac37766250cb2d37 |

## The runs (all MEASURED on this machine)

- Before the commit, on `271a6c21e`: the case alone, once: red at line 99 with 41,394 and the three new sums.
- On `0b8b83fbd`, the whole file `src/walk/person-coarse.test.ts` alone, twice, one after the other:
  - run 1: rc 0, 5 of 5 held, 308.65 s, ended 5:26 AM MT.
  - run 2: rc 0, 5 of 5 held, 305.48 s, ended 5:31 AM MT.
  - The two agree with each other and with the pin.
- On `0b8b83fbd`, the quick list whole (`tests/QUICK-SET.txt`): rc 0, 331 files, 3,264 held, 1 expected fail, 2 skipped, of 3,267; 330.49 s; ended 5:37 AM MT. The two case files are in it: 5 of 5 and 11 of 11 held.
- NOT MEASURED on this head: the slow list other than `person-coarse`; the page files; the built site. The slow node files, each alone, follow this mail.

## The cause (MEASURED, one take on each tree)

| tree | inputs of the take | against main's take |
|---|---|---|
| main `71d40e9cc` | 41,158 | the same tick for tick as main `0b1baf1ec` |
| the mended head `271a6c21e` | 41,394 | |
| `271a6c21e` with `src/hands/slot.ts` turned back to main | 41,158 | main's take, every line |
| `271a6c21e` with `src/hands/systems.ts` (line 124) turned back | 41,158 | main's take, every line |
| `271a6c21e` with `src/scenes/hands.ts` turned back | 41,394 | the mended take, every line |

So the file that moves him is `src/hands/slot.ts` (the tip's speed taken as the hand's own move, what the walker's body carried taken off), together with line 124 of `src/hands/systems.ts`, which hands it the walker of before the tick. `src/scenes/hands.ts` moves no tick of the take.

## The first tick

- First answer of the world that differs: on main `heart.altar:cut:roots` falls at tick 32,590 with no stroke, by the blade his body carries as he walks up. With the mend nothing is cut there.
- The inputs are the same through tick 32,626. The first input that differs is 32,627: main's performer moves forward (0.01893), the mended one stands (0, 0) at feet [-0.100, -1.000, -45.900] and strikes. The roots are cut by that stroke at 32,738.

## The 236 added ticks

The same 209 table answers come in the same order in both takes. Side by side (MEASURED ticks; the differences DERIVED):

| answer of the world | main | mend | gap | step |
|---|---|---|---|---|
| the roots cut | 32,590 | 32,738 | +148 | +148 |
| the lantern in his hand | 32,706 | 32,905 | +199 | +51 |
| the lantern stowed | 34,020 | 34,255 | +235 | +36 |
| the machete stowed | 34,106 | 34,351 | +245 | +10 |
| the idol taken, the escape begins | 34,276 | 34,502 | +226 | -19 |
| escape.altar:run | 34,545 | 34,783 | +238 | +12 |
| escape.heart:run | 35,072 | 35,311 | +239 | +1 |
| escape.flooded:run | 36,069 | 36,305 | +236 | -3 |
| the log run's gap | 38,671 | 38,908 | +237 | +1 |
| escape.away | 40,499 | 40,736 | +237 | 0 |
| the end | 41,158 | 41,394 | +236 | -1 |

148 lie before the stroke. The other 88: 97 more between the stroke and the stowing of both tools, 19 fewer to the idol, 12 more to the escape's first run, 1 fewer through the escape, 1 fewer in the tail (659 ticks after the look back on main, 658 with the mend). NOT READ: why the performer takes those stretches longer or shorter; his code is not walk's.

The take ends as before: in `escape.away`, the idol in hand, the tools riding, at [6.221, -1.100, 50.243] (main [6.229, -1.100, 50.263]).

Touches: swing touches 67 on main, 64 with the mend. Before tick 32,590 main has 4 the mend lacks, at ticks 7,488, 28,400, 28,433 and 28,455: swings counted by carrying, which changed no input. Light touches 93 on main, 92 with the mend.

## Every later standing case and judged view the move reaches (term 5)

READ on main `0b1baf1ec`; the raw list is `out/work/scratch/n4442-ticks-named-raw.txt` on the walk builder's machine. NOT READ again on `71d40e9cc`.

Needing a new number:
- `src/walk/person-coarse.test.ts` 37 to 40: this commit.
- `tools/kept-take.json` 4 and 5: still "ticks": 41152 and the older sum, behind main already since batch 167. Its own words: a head that moves the take writes this file again in its own commit (`npm run take -- --file <take> --write`). Under `tools/`, not walk's; not touched; waits on the lead's word whose it is.

Needing no new number:
- `config/showcase.json` 1237, the escape's views: the preset `escape` at tick 900, with no inputs of the take; its note names ticks 32413 and 33123 of takes of Dec 4; every view tick is 900 or less. Line 2301: a note naming tick 38120.
- No judged view is drawn at a tick of the take.
- Comments on older takes, no number tested: `src/perform/whole.test.ts` 1299, 1303, 1304, 1409, 1410, 1425, 2805; `src/perform/whole.ts` 530, 1048, 1853, 2630, 3604, 3676; `src/perform/route.ts` 61, 123; `src/perform/stay.ts` 6; `src/perform/perform.test.ts` 276, 308; `src/scenes/escape/sinking.test.ts` 235.
- `src/core/particles.test.ts` 57: 41152 in a list of ticks, not taken from the take.
- Tick counts of their own, not the take's: `tests/creatures/spider-mercy.test.ts` 27; `tests/creatures/fish.test.ts` 249; `src/scenes/escape/torrents.test.ts` 62.
- The slow node files that make the whole take: all held on main `0b1baf1ec` (42 of 42 files) and 41 of 42 on the older mended head `55863b2e7`, the one red being `person-coarse` 99 itself. NOT MEASURED yet on `0b8b83fbd`.

Stale words, not changed (the commit is the four values only): the comment over `AS_HE_WAS`, lines 33 and 34, still names main `e7569ee2e`.

## The cases by name (term 6)

`tests/walk/carried-tool-cuts-nothing.test.ts`, 5 cases:
1. "is given the two acts as the table has them, and the machete in the hand at both presets"
2. "the heart: W alone over the stairs and the floor's step, then at rest, then a turn of the rig each way cut nothing; a stroke from that place cuts"
3. "the heart: a stroke cuts: he comes to the altar with the machete low at his side, lifts it slowly and strikes down once"
4. "the boardwalk: a run at the vine curtain, as often as it takes swings to cut it and once more, counts no swing and cuts nothing"
5. "the boardwalk: strokes cut: he walks to the curtain, stands and strikes as often as it takes swings; each is counted once and the last takes the act"

`tests/walk/carried-tool-step-stair-run-turn.test.ts`, 11 cases (commit `7558decfa`): what it is given; the vine curtain by a run, a snap turn, the floor's step of 0.06 m, a stair of 0.2 m; the webs by the same four; the heart by a run and a snap turn. Each of the ten ends in strokes that cut.

What they pin, in one line: step, stairs, run and snap turn each fail to cut curtain and webs, walking does not free the heart, and a stroke still cuts all three.

## Not changed

The test's player; any standing case but the four values; the thresholds 2 m/s and 1.5 m/s; the counts of swings; `blockout.ts`; `cut.ts`; `tools/kept-take.json`; anything of the performer's.
