# The added case, the split, and the rows named beforehand (written 1:43 AM MT, Dec 9, 2026)

The lead's word of 1:32 AM MT (note n3390): "yes, the one case as worded in its PROOF, lines 35 to 44. Conditions: the test file's diff adds lines and removes none; the case is shown red once on main's draw.ts and green with the mend; far names beforehand the judged rows its mend may change."

## Heads (read by git)

- The batch line `agent/scenes-far`: `bd70ce33dfe37c0c05fe73a9ea60edf9974a56ff` = the case's commit `b665fe5cb2d49570efbbdc17d9589662502bb426` + a merge of main `84d4ced59229372e1483e88cc36bef1ce7343b4d`. My four folders on it: 16 files, 192 cases passed; tsc 0. MEASURED.
- The split `agent/scenes-far-disc`: `c86fd78e68cfef029b0f93a18329ea170268c4fe`, one commit over main `84d4ced5`, tree `6030f9b0858680f55c449bfc0d51034b858b79d0`: four files of `src/scenes/gate` (`draw.ts` +43 -5, `gate.test.ts` +31 -4, `models.test.ts` +4 -1, `stone.test.ts` +1 -1), each as at `bd70ce33`, nothing else. The gate's folder on it: 4 files, 34 cases passed; tsc 0 (`split-gate-vitest.txt`). MEASURED.
- Why a split: the batch line differs from main in 37 files; beside the gate's four and its report they are the heart's takes 49 to 62, which stay out (n3119), their pair pictures, `ASSETS.md` and the heart's recipe. The split is the tree I would offer and the "after" of the rows' proof. Neither is offered before the lead's measure.

## The case and its diff (`test-diff-stat.txt`, raw git output with the diff itself)

`git diff --numstat` of `src/scenes/gate/gate.test.ts` for `b665fe5c`: 10 added, 0 removed; no other file in that commit. The ten lines: one import (`cutToPaths`, `gatherConfigPaths`, `pathsForFolders` from `src/build/page-cut.ts`), one comment, one line that reads the whole config once into `named` (the case's wording uses that name), the case's six lines as worded, one blank line.

## Red once, green with the mend (raw vitest output, one run each, `gate.test.ts` alone)

| `draw.ts` laid in | result | the new case | raw file |
|---|---|---|---|
| main's (`b902d90c`, the same file as at `84d4ced5`) | 3 failed, 11 passed | red: `TypeError: discBuilt is not a function` (line 152); main's file has no `discBuilt`, so the two older disc cases are red with it | `red-page-main-draw.txt` |
| the disc's first commit `156e5458` (the page fault) | 1 failed, 13 passed | red, and it alone: `AssertionError: expected null not to be null` (line 153) | `red-page-156e5458-draw.txt` |
| the mend (HEAD) | 14 passed | green | `green-page-mend.txt` |

The second row is the one that shows what the case is for: every older case is green on the faulty file.

## The 22 judged rows, named beforehand

Expected to change: NONE. May change: NONE.

- No disc in the slot in the row's state (10 rows): landing.test, boardwalk.test, boardwalk.look, crossing.test, crossing.walker, causeway.test, causeway.head, gate.test, alligator.test, hands.test. The touched lines draw nothing there (`lists-proof.json`: the gate's lists of things are the same before and after at each of the 14 states with no disc; `gate.test` 0 px at the preview tier). MEASURED.
- The disc in the slot, on the rolled-aside door (12 rows). MEASURED by code from `world/layout.json` and `config/showcase.json` (no draw): the angle between the camera's axis and the disc (y 1.45, z 0, any x from 0 to 2.9): logrun.test 107.0 degrees; sideroom.test 94.8; roots.test, roots.walker, escape.test, escape.walker, spider.test, spider.walker 159.6 (the hall's one camera at z -15.086); flooded.test 175.2; flooded.under 167.6; heart.test 173.8. Over 90 degrees is behind the camera's plane: the disc cannot stand in the frame. roots.murals looks at the right wall: 85.9 degrees in plan, 16 m away behind the hall's wall. That nothing of it reaches these frames by light or shadow is STATED, not drawn: the rough pairs of all 22 test it.

## The proof by the amended rule (n3390, C), when main's head comes

1. Rough tier, all 22 rows, before (main's head as sent) and after (the split's tree over that head), one machine, lossless, pixel hashes as one text list; the first still timed.
2. Film-tier pairs: (i) rows named may-change: none; (ii) the judged rows of the unit whose files the batch touches: the gate has one, `gate.test` (read by code from `views`); (iii) any row whose rough pair differs; (iv) the batch touches no shared drawing code and no shared table: the four files are the gate's own.
3. Touched files by git: the four above. Why no other row can change at the film tier: the touched lines draw one thing, the disc in the slot, in place of a cylinder of the same size at the same place; where the slot is empty they draw nothing, and where it is full the disc lies behind the camera or behind the hall's wall.
4. No draw before main's head comes from the deputy.
