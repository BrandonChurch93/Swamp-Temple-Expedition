# n4485, point 2: the strand, take 180, handed in on a branch of its own (near, Dec 12)

Written Dec 12, 2026, 7:23 AM MT (clock read). No kit sentence is bent. No test's proof is changed: one case is added, no threshold of an older case moved. Nothing is marked complete. No paid call. No look number.

## The branch and its head

- Branch `agent/scenes-near-strand`, on top of the wisps (`agent/scenes-near-wisps` f7766083e1c7f3910128a7fd7c46c4379e6fc8b3, which lies still and is not touched).
- Head, full name: **3e3c443cf14da1b886bb0a644a3267fa28510efc**. It is a merge of main 65dcc1e818acd4134660fbf96c06d6f190257d37 (batch 184) into 3fbff962b20598a611287067a78201c5e965eeed, which is a merge of the wisps' head into the strand's one commit abac7b95b129434f206339b1e21b1a7127f26e45. Merges only, nothing rebased, no file met in either merge. `parts/PARTS.json` by `npm run parts` alone (18 sums of models.json; no row's state changed; unchanged by the second merge).
- Over main it carries the wisps (take 179) and the strand (take 180).

## What a player gains

At the landing and at the crossing the moss that hangs from the trunks' boughs is no longer dark, clumped hanks: it is pale grey-green and falls in thin threads, nearer S01's and S03's. At the landing it reads well. At the crossing, seen from far, it is now too thin and too sparse (see "What is not right yet").

## The files, with their lines (against the wisps' head f7766083e)

| file | lines |
|---|---|
| public/models/boardwalk/hanging-moss-thread.colour.png | new; 1,189,886 bytes, 1254 x 1254 RGBA, sha256 4a492b5bceb6b9b27dfcb2dc9d8ff43b6df639ea0956cb72718fecd808e66591; two runs give the same bytes |
| pipeline/generated/boardwalk/thread_sheet.py | new, 67 lines; no bpy; makes the sheet out of the folder's own hanging-moss.colour.png |
| pipeline/generated/boardwalk/sheets.params.json | line 23 becomes lines 23 to 25: the row `threads` (`hanging-moss-thread`: of hanging-moss, gain 1.6, runFrom 7, runTo 4, lenPx 40, widePx 1.2, wanderPx 6, wanderLenPx 30, thinPx 2) and `threadsNote` |
| public/models/boardwalk/models.json | +66: thirteen rows of `mapsByFile`, lines 4290 to 4293, 4301 to 4304, 4312 to 4315, 4323 to 4326, 4334 to 4337, 4345 to 4348 (the six crossing trunks) and 4386 to 4427 (the seven landing trunks); each reads `"hanging-moss": {"colour": "hanging-moss-thread.colour.png", "alpha": true}` |
| src/scenes/crossing/models.test.ts | +64: lines 17 to 18 (the png reader) and 522 to 583 (the new case) |
| ASSETS.md | +1 (line 1181) |
| pipeline/generated/boardwalk/RECIPE.md | +15 (lines 89 to 103), "A sheet made from a made sheet" |
| src/scenes/REPORT-near.md | +12 (lines 5 to 16) |
| parts/PARTS.json | 18 lines changed, by `npm run parts` alone |

The thirteen files: crossing-trunk-behind-the-platform-left, -crossing-left, -crossing-left-far, -crossing-right-1, -crossing-right-2, -crossing-right-far; landing-giant-trunk-beside-the-dock-left-of-the-boardwalk, landing-trunk-far-left, -far-right, -left-far, -left, -right-near, -right-of-the-boardwalk. No mesh is changed, no point moved. The folder's own sheet, the boardwalk's own tress and the gate's moss are untouched.

New config numbers: none in config. The new numbers are the maker's row (above) and the case's own: `STRAND_LIGHTER` 1.5, `STRAND_RUN_TEXELS` 4.

How it works: `mapsByFile` of the folder's table is read by `sheetsOf(table, material, file)` in src/world/maps.ts (not changed by me); a row is read whole in place of `maps`.

## The rule of the sheet

"colour times 1.6, the cut-out thinned from 7 to 4 texels": the strand's colour is multiplied by 1.6; the hanks are combed into wandering threads by a drawn-out noise so that the middle level run of strand falls from 7 to 4 texels; loose threads are kept whole. Two other rules were tried on the sheet alone and not kept (SEEN on the sheet, never drawn in a scene): each level run narrowed about its middle (it gave level bars), and each hank narrowed by a share of its thickness (it gave round holes).

MEASURED on the sheet: strand's middle colour 82, 82, 77 to 131, 130, 123 (middle light 1.585 times); middle level run 7 to 4 texels, three quarters 26 to 7; strand's share of the sheet 0.264 to 0.157.

It undoes, for these thirteen files, a part of takes 153 (the sheet's gain 0.88 to 0.6) and 157 (a body for each sprig), which had made the hung moss dark clumps at the lead's word of Dec 7. That is the lead's to weigh.

## The case, red first

"hangs the moss of the crossing's and the landing's trunks in a sheet of its own, of lighter and thinner strands than the folder's, and a copy that wears the folder's sheet is found" (src/scenes/crossing/models.test.ts).

- RED, MEASURED, 6:24 AM: the case alone laid on the wisps' head d2e67473a: RC 1, 26 faults, "the strand of hanging-moss.colour.png is 1.00 times as light as the folder's", "runs 7 texels across at the middle" (`raw-case-red.log`).
- GREEN, MEASURED, 6:25 AM: with the sheet and the thirteen rows: 10 passed, RC 0 (`raw-case-green.log`).

## What I ran

| what | head | result |
|---|---|---|
| tsc, parts --check, one working build, the quick list whole | 3e3c443cf (the head) | RC 0 each; 329 files passed; 3,251 passed, 1 expected fail, 2 skipped; 344 s; lowest free 957 MB (`gates-3e3c443cf/`) |
| the same | 3fbff962b (one merge before) | RC 0 each; 329 files; 3,251 passed, 1 expected fail, 2 skipped; 395 s; lowest free 944 MB (`gates-3fbff962b/`) |
| src/walk/person-coarse.test.ts alone | 3fbff962b | 5 passed, RC 0, 301 s; the three sums stand as the file keeps them: 41,158 ticks, inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42, calls f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f, stood 13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f |
| src/walk/person-coarse.test.ts alone | 3e3c443cf (the head) | 5 passed, RC 0, 303 s; the same three sums stand (the file keeps them and the cases ask them); lowest free 1,076 MB |

Both models test files (crossing, landing) ride in the quick list. Slow files: person-coarse, 301 s; the quick list 344 s whole.

Not run, and why: `tests/core/page.test.mjs` alone: this head touches what the page loads (a new sheet and the table of the boardwalk's folder); my machine can run it; n4303 says it is not asked of me, so it is named here and not run. `tests/tools` one file at a time: no row's state is changed, so none was run apart from those that ride in the quick list. The head touches no walk, creature, config/showcase.json, engine, layout or collider file; person-coarse was run by "when unsure, run it".

## The stills and the pairs (all unmarked; film tier, 2720 x 1530; phone copies 844 px across)

Which tree each still was drawn on, plainly:

- `strand-180-crossing.test.png`: drawn 6:25 to 6:43 AM on the wisps' head d2e67473a with the strand's files laid on it, BEFORE main c16473725 was merged. That merge brought four landing trunk files, landing.models.json and the hands' files, no file of the crossing; RECKONED the crossing's frame is the same on the head; it was not drawn again.
- `strand-180-landing.test.png`: drawn 6:46 to 7:01 AM on 3fbff962b (clean tree), one merge before the head; the last merge brought tools/kept-take.json and kit/PROGRESS.md alone.
- The crossing's "before" is the wisps' head d2e67473a's own still (take 179). The landing's "before" is take 177's still, drawn on the hang's branch (5ea65d3ca, landed as batch 180) before the wisps; no landing still of the wisps' head exists. The wisps changed five crossing trunk files; whether any shows in the landing's frame is UNKNOWN to me.

On the report branch, under `play/strand/`:

- `strand-180-wisps-head-and-take-180-left-cut-phone-844.png`, `...-right-cut-phone-844.png`: the crossing, the wisps' head at the left, the take at the right.
- `strand-180-crossing.test-beside-S03-phone-844.png`: the take beside S03.
- `strand-180-landing-177-and-take-180-top-cut-phone-844.png`: the landing's top, take 177 at the left, the take at the right.
- `strand-180-landing.test-beside-S01-phone-844.png`: the take beside S01.
- `sheet-before-and-after-phone-844.png`: the folder's sheet beside the new one.

The full-size pairs and stills stay on my machine under `ste-pairs/out/work/near/mends/` (same names without `-phone-844`).

n4512 says "preview" of the pairs. Mine are at the film tier, as every pair of mine so far. If the preview tier is meant, I draw the two views at it on your word.

## MEASURED on the stills (by code, a box of moss before bright fog; `raw-strand-measure-180.log`, `raw-strand-measure-landing-180.log`)

| | strand's middle colour | strand's light over the fog's | level runs, middle / three quarters, px | strand's share of the box |
|---|---|---|---|---|
| crossing, box 2200,60,2700,430: before (wisps' head) | 117, 98, 71 | 0.42 | 4 / 11 | 0.38 |
| crossing: the take | 177, 158, 124 | 0.67 | 1 / 2 | 0.058 |
| crossing: S03 | 186, 155, 104 | 0.65 | 2 / 6 | 0.25 |
| landing, box 1240,20,1540,240: before (take 177) | 74, 64, 48 | 0.43 | 6 / 17 | 0.446 |
| landing: the take | 114, 100, 77 | 0.66 | 2 / 4 | 0.264 |

S01 has no clean box of moss before fog at the same place (a box of it, 380,60,740,420, holds trunks: share 0.61), so no figure of S01 stands in the table.

## What is not right yet (SEEN by me, not a score)

- Colour: at both views the strand's light over the fog's now sits at S03's (0.67 and 0.66 against 0.65).
- Thickness at the landing (near): fine pale strands, the hanks still read as hanks. Good to my eye.
- Thickness at the crossing (far): the thinning overshoots. The threads fall under the look's alpha cut (0.5) at that distance and the moss's share of the box drops from 0.38 to 0.058, where S03 has 0.25: the moss reads as a faint sparse haze of threads, thinner than S03's. I had named this as the risk of thinning the cut-out rather than the mesh.
- A next step I could take on a trial branch, one draw of the crossing: keep more of the cut-out (runTo 5 or 6 of 7, or wider threads, widePx 1.2 to about 2) with the colour as it is. Not done; it is a trial draw, open by the closing lines.

## Heavier than counted, and the lowest figures

Nothing heavier than counted. Lowest free on the work disk: 965 MB in the crossing's still, 947 MB in the landing's still, 944 MB and 957 MB in the two gates. The memory disk stood at 3,139 MB throughout; nothing was written there. The rule-10 lines lie beside the logs (`*.rule10.txt`).

## Slips of mine

- Long listings on my own screen: the tables of models.json and rows of the noise trials while building the sheet, and at 7:15 AM the whole record (.json) of the landing's still, where I had meant its first lines. Nothing was written or changed by them.
- The landing has no "before" of the wisps' head itself (above).
