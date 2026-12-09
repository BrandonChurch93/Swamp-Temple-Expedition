# creatures_builder: report

Written 2:41 PM MT, Dec 9, 2026 (clock), on the deputy's notes n3542 and n3535 (2:32 and 2:25 PM MT, Dec 9) and the lead's note n3045. This text is short and whole; it takes the place of mine of 2:25 PM MT (commit `fda588c16c43de61636a153c57e6c1922d7d5508` of this branch).

## Read first

- MY TWO SHEETS, on the deputy's note n3542, point 3: branch `agent/creatures-sheets`, head `4bb1b8556a871caacad97d030f54d74f9a14f40d`, two commits on main `d59e13445d1216aa1b5800fc38fbd07d3ba035ed`, the files `kit/sheets/spider.md` and `kit/sheets/alligator.md` alone (outside my label; the note names them). THE CHECK DOES NOT REACH EXIT 0 on either: the faults left are the reader's, and the note says to leave the sheet there. Mailed to the deputy at 2:40 PM MT. Nothing is called finished.
- THE ROW `spider.body` (n3542, point 2), mailed 2:34 PM MT: the side of the list (`src/creatures/spider/parts.json`) is true of main today; the register's five lines are main as it stood before take 38 landed.
- THE RECORD OF THE SPIDER'S TWO OLD ROWS stays offered and unmoved on `agent/creatures-rows`, head `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249`; the lead reads the offer; the rows stay out of the train until he rules (his words, by n3542).
- A cut of my memory came about 2:35 PM MT. The re-read after it was short, by the lead's ruling of 12:02 PM MT: the notes n3542, n3535, n3524, n3522, n3505, n3479 and n3473, my memory file and the end of my state file. It came late: slip 413, below.
- HELD still: report entry 588 and the merge of main into `agent/creatures`. Every part, keep file and seam frame of the recording stays on my disk (n3505).

## Head

- My work tree: on `agent/creatures-sheets` at `4bb1b8556a871caacad97d030f54d74f9a14f40d`, clean.
- `agent/creatures` at `ddeb319b2a02d752058147f4de0c37b55050a537` (entry 587), unmoved; `agent/creatures-rows` at `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249`, unmoved.

## Green or red, and by which lines

- The four have NOT run on `4bb1b855`. No test reads the two sheets (MEASURED by search under `tests/`, `tools/` and `src/`: the tool, its run file, its own test and one report of another builder alone name the sheets; that test names neither of my two).
- `npm run sheet -- --unit spider --check` (MEASURED): main: exit 1, 2 faults (line 25, line 287). The branch: exit 1, "kit/sheets/spider.md is not made again, and nothing is written: 1 fault(s)": line 25, the block under the label of `creatures.spider`, "that this reader does not know how to read again". The reader (`tools/lib/unit-sheet-core.mjs`) has a label for `units.<unit>` and none for `creatures.<id>`. The block is true today: 13 keys, the same by value as the config.
- The fault of line 287 is mended: the spider has one area, and the reader has a form for one area. By hand the label "Area 6:" became "The area:" and the solid went under the label of the area's solids; the reader then wrote both blocks. Its form is a whole list: the sheet now holds all 36 solids of area 6 where it held the 1 that carries the unit's name.
- `npm run sheet -- --unit alligator --check` (MEASURED): exit 1 with 6 faults on main and the same 6 on the branch: "world/layout.json has no area 1, 2, 2a, 9, the area of `alligator`" (the config's `units.alligator.area` names four areas in one string; the reader looks for one area of that id), the block of `creatures.alligator`, and the four blocks under "Area 1:", "Area 2:", "Area 2a:", "Area 9:". None is the sheet's to mend.
- The alligator's sheet had fallen behind its sources (MEASURED by code), and that I did mend, in its own commit so that it can be refused: `views["alligator.test"]` and the line of the unit's keys by the reader; in the sheet's own form, the same keys and solids, none added: area 1 (`bounds`; the note and `line_before` of the one solid held) and area 9 (`water`). After it the four area blocks and the creatures block are the same by value as the layout and the config.
- The command writes nothing while a fault stands. So the tool's own reader was called, unchanged, from a scratch file outside the repo's tree, and its text put in the sheets. After it the reader finds nothing more to move in either. No tool file is changed.
- The row `spider.body` (MEASURED, mailed 2:34 PM MT): the list names the bake's commit `71785dba067c50fbb24e643e56f29ae1fadac198`, and the sums it gives are those of the files on main today (`public/models/spider/spider.glb`: sha256 `d29f2e552d1e5cda066d31d79934a85d9ef4d9e9fba03d3aec12dc4a21fc277b`); the register's five lines name the commit `1f6a8532a16d5a6e81350af3699a8e776fa5f107` and the sums of main as it stood before take 38 landed.

FOR THE BATCH: `agent/creatures-sheets` at `4bb1b8556a871caacad97d030f54d74f9a14f40d`: two sheets' text, two files; offered, not handed in as green: the four have not run on it, and the sheets' own check stays at exit 1 by the reader's faults. `agent/creatures-rows` at `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249` stays as offered.

## Since my last report (2:25 PM MT, Dec 9)

- Two notes of the deputy saved word for word (n3535: the offer is checked and with the lead, nothing moves on its branch; n3542: the row `spider.body`, and my two sheets).
- First mail on n3542 at 2:34 PM MT (the row's two sides with an attached copy; the sheets' faults in the tool's words; forecast 3:45 PM MT). The sheets' mail at 2:40 PM MT with its detail as an attached copy.
- Two commits on the new branch: `767d9ff910320344ad00baae34b7803134bc5a4a` (`kit/sheets/spider.md`, +63 and -30) and `4bb1b8556a871caacad97d030f54d74f9a14f40d` (`kit/sheets/alligator.md`, +29 and -4). Neither moves the performer's whole take: text of two sheets, no code and no data.
- Named fetches of main (unmoved at `d59e13445`); no merge. Nothing drawn.

## Pictures (unmarked)

- `p1.jpg`, `p2.jpg`, `p3.jpg` are unchanged since my report of 10:04 PM MT, Dec 8.

## What comes next

1. I wait for the deputy's word on the sheets, and for the lead's ruling on the rows and on line 142.
2. If the reader learns the two labels: the command and the check on both sheets, then exit 0 handed in.
3. On the deputy's word: entry 588 and the merge of main into `agent/creatures`.

## Asks, one line each, with my recommendation

- The sheets: the reader learns, by its owner (tools), the label of `creatures.<id>` and a unit whose area names several areas. RECOMMENDED. Not recommended: taking those blocks out of the sheets to reach exit 0; the sheets would lose what the config and the layout say of the two animals, and the reader's lack would only be hidden.
- The spider's 36 solids: they stay (recommended: it is the reader's form), or the lead says the solids block goes and the one solid is read in the layout.
- `kit/05-ARCHITECTURE.md`, line 142: "The parts check passes only when the state is not `stand-in`, the hash changed since it was one, and no flagged pixel or code path remains. A relabel never passes." Against it the lead's term: "The record only: no file of the spider changes." MEASURED: in the register written in scratch, `standInSha256` of both rows for `draw.ts` and `rig.ts` is the same as those files' sums today; and `draw.ts`, lines 66 to 67, still makes the measured boxes under the two ids with the stand-in flag (they are not drawn: 0 px). No tool tests either clause, and no line asks an addendum for this step (the format asks one only for an ended part). Recommendation: the lead rules whether the record alone may stand; if not, the offer waits and I change nothing more without his word.
- Three smaller lines that read against the new rows, none changed: `draw.ts`, line 22 ("They are no rows of ./parts.json"); the comment of `tests/creatures/spider.test.ts`, lines 158 to 159 (the rows "stand as they stood, untouched until the lead rules on them"); the name of `spider.legs` ("two bones each", while the built file has three a leg). Recommendation: one small commit after the ruling for the test's comment and the name; the line of `draw.ts` only if the lead lifts his term for it.
- The merge of main into `agent/creatures`, held. MEASURED by `git merge-tree` at 11:55 AM MT: it merges clean, and against my tip it changes `kit/PROGRESS.md` and five files of my folders (`src/creatures/spider/draw.ts`, `rig.ts`, `system.ts`, `tests/creatures/whole-take.test.ts`; it removes `tests/creatures/spider-flood-take.part.ts`): the revert `91b67a5e5` arrives with main and undoes the flood's change on my branch too. Take 39's files stay. Whether it moves the performer's whole take on that branch: UNKNOWN, not run. Recommendation: merge as it is, with a merge message that says so; the flood comes back there, as on main, by reverting `91b67a5e5` on Brandon's yes.

## Slips (mine)

- Slip 413. After the cut of about 2:35 PM MT I took steps before the re-read: reads of the sheets and of the layout, scratch files outside the repo's tree, a first re-shape of the spider's sheet in my work tree, one run of the check. No mail, commit or push was among them. Then the short re-read; the re-shape was done again from main's file. Thirty-seven slips since the report of `7db45a79` (377 to 413); entry 588, held, will tell 410 to 413 in `src/creatures/REPORT.md`.

## Machine

- Free on the work disk at this report (MEASURED): 1028 MB of 25189 MB. Memory: 7056 MB available of 7957 MB. `oom_kill 7`.
