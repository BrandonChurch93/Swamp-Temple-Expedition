# The helper `partsFaults` of src/scenes/logrun/checks.ts, line 146: which of the two

Far, for the deputy's note n3636 (the lead's ruling of 7:27 PM MT on the plan for built water: the helper "reads both kinds as the first does, or the two become one; its owner says which, on paper."). Written 7:43 PM MT, Dec 9. A paper; no code, no file of main changed. Read on origin/main `c660244ee67ab714d3723d1e72ac1d666c672296` through git.

## Which

The two stay two, and mine reads both kinds as the tools' will. They do not become one.

## The two, as they stand (MEASURED by reading)

| | mine: `src/scenes/logrun/checks.ts`, line 146 | the tools': `tests/scenes/checks.ts`, line 210 |
|---|---|---|
| takes | `(sources, unit, file, list, own, others)`: the file as a value, one list | `(unit, lists)`: reads the file from disk, several lists |
| holds | the file is, to the letter, the list the layout gives (`partRows`, `logrun/blockout.ts` line 411); no row that is not drawn at rest; no drawn part without a row; no id twice; no space in an id | the unit's name; ids once, of the unit, no space; each method a heading of `kit/03-METHOD.md`; each row not ended a stand-in (line 221); each file there; a name; an ended row not drawn; no row never drawn; no drawn part without a row |
| its drawn parts | `standInsOf(list)`, line 151 | `standInsOf` of every list, line 225 |
| called by | the tests of escape (4 lines), flooded (3), heart (4), logrun (5), roots (6), sideroom (3) | causeway.test.ts 61, crossing.test.ts 42, landing.test.ts 62; and roots.test.ts under the name `listFaults` (line 22; lines 243 to 251) |

## Why not one

1. They hold different things, and neither holds the other's. Mine takes the file as a value so that a test can hand it a broken copy (a row cut, a stray row, a wall's row left out: 18 of its 25 call lines ask for a fault of such a copy), and it holds the file against the layout's own list. The tools' reads the file from disk and holds the format, the kit's headings, the files and the ended rows. One helper would need both ways in, or one of the two holds would be lost.
2. The roots' test uses both, on purpose: mine for the list of the layout, the tools' for the ended rows. That is the one file where the shared name is seen, and it already imports the tools' under another name.
3. Becoming one moves test lines in nine test files (25 call lines of mine; 7 of the tools': one each in the causeway's, the crossing's and the landing's test, four in the roots'; the import lines). Each would have to be named to the lead before it moves. Reading both kinds moves no caller's line: the change lies inside the helper.

## What "reads both kinds as the first does" asks of mine, in words

The plan for built water (engine's `plan-built-water.md`, section 5, view 5; STATED there) asks of the tools' helper: a row whose part is drawn as a built sheet must read built; a row drawn as a stand-in must read stand-in; a row drawn as neither is never drawn. Mine would ask the same, from the same one place the plan names for every sheet of a list (its `waterSheetsOf`), so that the two cannot drift:

- line 151: the drawn parts are the stand-ins and the built sheets; a row whose water is drawn as a built sheet is then no "row of parts.json that draw.ts does not draw at rest";
- line 149: the layout's list writes every row as a stand-in (`blockout.ts` line 413); for a part drawn as a built sheet the row is asked to read built, by the list handed in, and a row that reads built over a stand-in sheet, or stand-in over a built sheet, is a fault;
- the same file's other readers of `standInsOf` go with it: `drawnFaults` (line 40; its water lines 54 and 64) finds a water of the layout once, of either kind, at the layout's outline and depth; the takes' check (line 221) counts a built sheet as drawn;
- a made model is left as it is today: the rooms' tests swap it for the grey stand-in of its thing and read its row "as the row it began as" (`flooded.test.ts` lines 34 to 38 and 62 to 66). No line of that moves.

Its test, when it is laid: broken copies first, each seen red (a built sheet under a row that reads stand-in; a stand-in sheet under a row that reads built; a sheet taken out; a part drawn as both kinds).

## When, and what waits

- MEASURED: `waterSheetsOf` and `builtWaterOf` stand in no file of main today. Mine can move only after engine's thing is on main.
- MEASURED: of the six units that call mine, rows of the method Water stand in flooded (1), sideroom (1) and heart (2), all stand-in; escape, logrun and roots have none. Mine moves before the first of those four rows flips, as the tools' reading says.
- The escape's rising water and its swamp (my rows A of n3608) are not rows of the method Water; the plan leaves their sheets stand-in (its lines 110 to 112, STATED). If they are ever handed as built sheets, `escape.test.ts` lines 289 to 293 read them through this helper, so it moves before that too.
- The file lies in the log run's folder, which is near's since n2510; by n3355 I touch nothing under `src/scenes/logrun/`. n3636 names me the helper's owner, and I answer as that on paper. The change itself needs a word that lifts n3355 for this one file, or near lays it by this paper.
- The name: if the lead wants the two names apart, mine takes the new one; that costs six import lines and the 25 call lines, each named first. I do not ask for it.

No code is written for any of this.
