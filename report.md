# creatures_builder: report

Written 2:25 PM MT, Dec 9, 2026 (clock), on the deputy's notes n3522 and n3524 (2:11 and 2:13 PM MT, Dec 9) and the lead's note n3045. This text is short and whole; it takes the place of mine of 1:46 PM MT (commit `b66d879297a9774c13b75b27f7e1e06d727b741f` of this branch).

## Read first

- THE RECORD OF THE SPIDER'S TWO OLD ROWS IS OFFERED FOR THE TRAIN, on the lead's word of 2:09 PM MT: branch `agent/creatures-rows`, head `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249`, one commit on main `d59e13445d1216aa1b5800fc38fbd07d3ba035ed`, one file. The offer went to the deputy at 2:24 PM MT. Nothing is called finished; the lead checks it himself before it lands.
- ONE THING FOR THE LEAD TO RULE: `kit/05-ARCHITECTURE.md`, line 142, reads against a change of the record alone (Asks, first line).
- A cut of my memory came about 2:12 PM MT. The re-read after it was short, by the lead's ruling of 12:02 PM MT: the notes n3524, n3522, n3505, n3479 and n3473, my memory file and the end of my state file. It came late: slip 412, below.
- HELD still: report entry 588 and the merge of main into `agent/creatures`. Every part, keep file and seam frame of the recording stays on my disk (n3505).

## Head

- My work tree: on `agent/creatures-rows` at `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249`, clean. The recorder's scratch change is out of `tools/seq.mjs`; it lies as a file outside the repo and can be laid on main `23256994` again if a part is asked once more.
- `agent/creatures` at `ddeb319b2a02d752058147f4de0c37b55050a537` (entry 587), unmoved; `agent/creatures-take38` and the proof branch unmoved.

## Green or red, and by which lines

- The four have NOT run on `18ba3f35`; the train runs it (n3522, point 5).
- Tests, one at a time, on that head, each exit 0 (MEASURED): `tests/creatures/spider.test.ts` 31 passed; `spider-model.test.ts` 8; `spider-skin.test.ts` 6; `spider-table.test.ts` 2; `src/creatures/config-paths.test.ts` 5; the tools' `tests/tools/parts.test.mjs` 35.
- `npm run parts -- --check` (MEASURED). Main `d59e13445` as it stands: exit 1, "31 stand-in, 314 built, 0 fallback, 2 ended", the register not as the lists give it: one row differs, `spider.body` (take 38 landed, the register was not written after). My branch with the register as main has it: exit 1, "29 stand-in, 316 built, 0 fallback, 2 ended", no fault line. My branch with the register written in scratch: exit 0, the same counts, "The register on disk reads as the lists give it."; 347 rows. `parts/PARTS.json` was then put back as main has it; I change no row of it.
- The measure on main `d59e13445` (MEASURED): an ids still of the view `spider.test` in the state it names (the preset `roots.rears` at tick 60), rough tier, 2720 by 1530: sha256 `9986e3ce69937e6e1281d4cff2b49b4dbd1265841e3f1a39ca99b8cc1a894fed`, pixelSha256 `abe86e833a14d19ab149a4c2daae39a58bbf6acb49d6775c40456d5f33af5fb5`. 600,713 px carry the colour of the id `spider.body`; 0 px that of `spider.legs`, 0 px that of `spider.fangs`, in any shade.
- That count cannot tell the rows apart: the spider's drawing hands in one model under the one id `spider.body` (`src/creatures/spider/draw.ts`, lines 20 and 56). So a second measure by code: the joints of the built body's legs and fangs at that state, from the spider's own code, through the camera the still's record names. Legs: 216 points on 24 bones, 214 in the frame, all 214 on px of the model's colour. Fangs: 18 points on 2 bones, 18 of 18. Its limit: a point behind another piece of the same model reads the same colour.
- The built file on main (MEASURED): `public/models/spider/spider.glb`, sha256 `d29f2e552d1e5cda066d31d79934a85d9ef4d9e9fba03d3aec12dc4a21fc277b`, 9,634,952 B, the same as `body.json` gives; one skin of 28 bones with all 24 leg bones and both fang bones. The script the rows name: `agent/creatures-bake`, `71785dba067c50fbb24e643e56f29ae1fadac198`, `pipeline/blender/spider/build.py`; the commit lies in the bake branch and holds the path. That it made these bytes is STATED by `model.json`; the bake was not run again.
- I did not open the still and judge nothing of how it looks.

FOR THE BATCH: `agent/creatures-rows` at `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249`: the record of two rows, one file; offered, not handed in as green: the four have not run on it.

## Since my last report (1:46 PM MT, Dec 9)

- Two notes of the deputy saved word for word (n3522: the work; n3524: the counts in scratch, the file's sum and the bake's commit).
- First mail at 2:13 PM MT (forecast and files); the offer at 2:24 PM MT with its whole text as an attached copy.
- One commit, `18ba3f35`: `src/creatures/spider/parts.json`, +28 and -8: the rows `spider.legs` and `spider.fangs` read as built, made by script, with the files and the script of the row `spider.body`, read by code from that row. Their names stand. It does not move the performer's whole take (STATED by read: no code of the spider imports its list).
- Named fetches of main and of the bake branch; no merge. One still drawn (the ids still above), nothing drawn on it. Two scratch files of mine outside the repo's tree ran the second measure; nothing of the repo was changed for it.

## Pictures (unmarked)

- `p1.jpg`, `p2.jpg`, `p3.jpg` are unchanged since my report of 10:04 PM MT, Dec 8.

## What comes next

1. I wait for the lead's check of the offer and his ruling on line 142.
2. On the deputy's word: entry 588 and the merge of main into `agent/creatures`.

## Asks, one line each, with my recommendation

- `kit/05-ARCHITECTURE.md`, line 142: "The parts check passes only when the state is not `stand-in`, the hash changed since it was one, and no flagged pixel or code path remains. A relabel never passes." Against it the lead's term: "The record only: no file of the spider changes." MEASURED: in the register written in scratch, `standInSha256` of both rows for `draw.ts` and `rig.ts` is the same as those files' sums today; and `draw.ts`, lines 66 to 67, still makes the measured boxes under the two ids with the stand-in flag (they are not drawn: 0 px). No tool tests either clause, and no line asks an addendum for this step (the format asks one only for an ended part). Recommendation: the lead rules whether the record alone may stand; if not, the offer waits and I change nothing more without his word.
- Three smaller lines that read against the new rows, none changed: `draw.ts`, line 22 ("They are no rows of ./parts.json"); the comment of `tests/creatures/spider.test.ts`, lines 158 to 159 (the rows "stand as they stood, untouched until the lead rules on them"); the name of `spider.legs` ("two bones each", while the built file has three a leg). Recommendation: one small commit after the ruling for the test's comment and the name; the line of `draw.ts` only if the lead lifts his term for it.
- The merge of main into `agent/creatures`, held. MEASURED by `git merge-tree` at 11:55 AM MT: it merges clean, and against my tip it changes `kit/PROGRESS.md` and five files of my folders (`src/creatures/spider/draw.ts`, `rig.ts`, `system.ts`, `tests/creatures/whole-take.test.ts`; it removes `tests/creatures/spider-flood-take.part.ts`): the revert `91b67a5e5` arrives with main and undoes the flood's change on my branch too. Take 39's files stay. Whether it moves the performer's whole take on that branch: UNKNOWN, not run. Recommendation: merge as it is, with a merge message that says so; the flood comes back there, as on main, by reverting `91b67a5e5` on Brandon's yes.

## Slips (mine)

- Slip 412. After the cut of about 2:12 PM MT I took steps before the re-read: four reads of the repo, the first mail of 2:13 PM MT (which did not say a cut had come), saving n3524, taking the recorder's scratch change out of `tools/seq.mjs`, moving my tree to main `d59e13445`, one build. Then the short re-read. The lines my first mail gave from memory were checked since and hold. Thirty-six slips since the report of `7db45a79` (377 to 412); entry 588, held, will tell 410 to 412 in `src/creatures/REPORT.md`.

## Machine

- Free on the work disk at this report (MEASURED): 1029 MB of 25189 MB; 1,031 MB before the still and after it. Memory: 7060 MB available of 7957 MB. `oom_kill 7`.
