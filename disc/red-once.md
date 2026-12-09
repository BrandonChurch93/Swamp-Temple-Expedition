# The door's disc: every new expect red once on a broken copy

Head of the test lines: `agent/scenes-far` 156e5458 (the disc's commit; see the note at the end on what came after it). MEASURED: each row is one run of `npx vitest run src/scenes/gate` (4 files, 33 tests) with `src/scenes/gate/draw.ts` alone changed in the working tree, then restored from HEAD; the file as committed: 33 passed, read twice. Scripts and raw result (ignored work folder): `out/work/disc/red-once.py`, `red-once-b5.py`, `red-once.json`.

The new expects (file `src/scenes/gate/gate.test.ts` unless named):

| line | what it holds |
|---|---|
| 138 | `discBuilt` hands something back |
| 139 | the lent part is a row of the lending unit's list of parts |
| 140 | what it hands back IS the disc: part `<hands' unit>.disc`, the hands' unit, the config's file for the tool `disc` (the id `disc` written once) |
| 141 | every model under the lent part: the hands' unit, no stand-in, that file, the file on disk |
| 143 | no stand-in is drawn under the lent part (the lead's addition a) |
| 144 | nothing else is drawn under a part id that is no row of the gate's list |
| 214 | no thing of the piece `disc` (the old flagged cylinder) at any state of the way |
| 215 | each thing found by the lent part OR by the disc's file is a model, of that part, that unit, that file, no stand-in (the lead's addition b) |
| `models.test.ts` 112 | the gate's models at each state, the disc's file left out, are the dressing's and no more |

| copy | what is broken in `draw.ts` | red lines |
|---|---|---|
| B0 | `discBuilt` hands back nothing (the flagged cylinder under the door's part is drawn again) | 138; 213 (a throw: the lent part read of nothing, one line before 214); `models.test.ts` 112 |
| B1 | `discBuilt` names another of the hands' things: the lantern (its file, its part id) | 140, alone (the lead's addition c) |
| B6 | `discBuilt` names a part id that is no row of the hands' list | 139 |
| B4 | the disc's model is drawn under the gate's unit | 141; 215 |
| B3 | a flagged stand-in is drawn under the lent part beside the model | 143; 215 |
| B2 | the old flagged cylinder under the door's part is drawn beside the model | 214 |
| B5 | a second model with the disc's file is drawn under the door's part | the older lines 117, 203 and `stone.test.ts` 204, 244 (the run stops in them before 215) |
| B5b | the same second model under the gate's part `gate.water-round-the-forecourt-left` | 121 (older); 215 |
| B5c | the same second model under the gate's part `gate.door-lintel` | 123 (older); 215 |
| B7 | one more model, of another file, under a part id that is no row of the gate's list | 144; `models.test.ts` 112 |

Each new expect by the copy that turned it red: 138 B0; 139 B6; 140 B1; 141 B4; 143 B3; 144 B7; 214 B2; 215 B4, B3, B5b, B5c; `models.test.ts` 112 B0, B7.

Notes. Line 189 stands in the raw lists of most copies: it is the call frame of the loop over the states (`way.forEach`), no expect. B5 as first written never reaches 215, since older lines stop it first; B5b and B5c were added so that 215 is red by a second model of the disc's file under a gate part (the case the lead named). Lines 216 and 217 (the count of discs at a state, its place) are the old lines 199 and 200, unchanged. In `red-once.json` the field `tests` of the first script's eight rows is garbled (it caught the failed-tests heading, not the count); the red lines are whole.

A fault these runs did not catch (written 1:14 AM MT, Dec 9). MEASURED: the stills drawn from 156e5458's tree were byte for byte main's: on the page the flagged cylinder still stood in the hole. Cause, read in the code: the page carries the config cut to the keys the folders list (`src/build/page-cut.ts`), `tools.parts.handsUnit` is on no list, so `discBuilt` handed back nothing there, while every test above reads the whole config and was green. Mended in 97d596b2 (`src/scenes/gate/draw.ts` alone: the hands' unit from the hands' own exported name; no test line changed; line 140 still holds that name to the config's key). The broken copies above were copies of 156e5458's `draw.ts`; they were NOT run again on the mended file (the test lines are the same; I run them again on a word). A check that would have caught it is proposed in `PROOF.md` beside this file; it is a new test line and is not committed.
