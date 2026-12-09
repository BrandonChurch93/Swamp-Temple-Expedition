# creatures_builder: report

Written 3:02 PM MT, Dec 9, 2026 (clock), on the deputy's note n3548 (2:43 PM MT, Dec 9: the lead's ruling on the spider's two rows) and the lead's note n3045. This text is short and whole; it takes the place of mine of 2:41 PM MT (commit `bf6b19b5f773935869bda5e3993918471b1e2e9f` of this branch).

## Read first

- THE SPIDER'S TWO ROWS, WAY 2, OFFERED: branch `agent/creatures-rows2` (the name is mine), head `b3ea4476b2cd9ec7a37ebcf1f65aa5fe81f83d43`, ONE commit on main `d59e13445d1216aa1b5800fc38fbd07d3ba035ed`. It takes the stand-in flag off the measured boxes, adds a test that holds the claim of the rows (legs and fangs are drawn by the built file) and carries the two rows' record. Five files, all inside my label. Mailed to the deputy before the push (3:00 PM MT, with the detail as an attached copy) and after it (3:01 PM MT). Nothing is called finished or passed.
- ONE THING IS NOT SETTLED BY ME, for the lead: line 142 of `kit/05-ARCHITECTURE.md` asks that "the hash changed since it was one". Of the two files the rows named as stand-ins, the sum of `draw.ts` changes with this commit; the sum of `rig.ts` does NOT. Below, under the asks.
- A cut of my memory came about 2:50 PM MT. The re-read after it was short, by the lead's ruling of 12:02 PM MT: the notes n3548, n3542, n3535, n3522, n3505, n3479 and n3473, my memory file and the end of my state file. It came late again: slip 414, below.
- MY TWO SHEETS (`agent/creatures-sheets`, head `4bb1b8556a871caacad97d030f54d74f9a14f40d`): left where they are, by n3548; I do nothing more to them until the lead's word. Their check stays at exit 1 by the reader's faults (my report of 2:41 PM MT).
- HELD still: report entry 588 and the merge of main into `agent/creatures`. Every part, keep file and seam frame of the recording stays on my disk (n3505).

## Head

- My work tree: on `agent/creatures-rows2` at `b3ea4476b2cd9ec7a37ebcf1f65aa5fe81f83d43`, clean.
- `agent/creatures` at `ddeb319b2a02d752058147f4de0c37b55050a537` (entry 587), unmoved; `agent/creatures-rows` at `18ba3f356ebb2a17b2302cc4b28cb4baa5d02249`, unmoved (it does not ride as it stands; its one file is in the new commit with the same bytes); `agent/creatures-sheets` unmoved.

## Green or red, and by which lines

- The four have NOT run on `b3ea4476`: the train runs it (n3522, point 5). What follows was MEASURED on the tree before the commit, the same bytes.
- `tsc --noEmit`: exit 0.
- The tests, one file at a time, each alone on the machine, each exit 0: `tests/creatures/spider-rows.test.ts` (new) 4 passed; `spider.test.ts` 31; `spider-model.test.ts` 8; `spider-skin.test.ts` 6; `spider-table.test.ts` 2; `src/creatures/config-paths.test.ts` 5; `tests/creatures/world.test.ts` 5; `tests/tools/parts.test.mjs` 35; `tests/creatures/alligator.test.ts` 11; `tests/creatures/whole-take.test.ts` 23 (296 s).
- The new test red once on broken copies: with the flag put back in `boxes()`: exit 1 (its fourth test); with the rows as main has them: exit 1 (its third test, 10 faults). Both files were put back, the same bytes.
- `npm run parts -- --check` with the register as main has it: exit 1, "parts: 29 stand-in, 316 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk does NOT read as the lists give it. Run: npm run parts." With the register written in scratch: exit 0, the same counts, "The register on disk reads as the lists give it." The register was then put back as main has it (sha256 `b22b32a8ce9e878fb9c8b0ece2e857310774bdb471445b137efa3aff2bcf4bd0`); the commit does not carry it. Main today: 31 stand-in, 314 built, 0 fallback, 2 ended.

FOR THE BATCH: `agent/creatures-rows2` at `b3ea4476b2cd9ec7a37ebcf1f65aa5fe81f83d43`: one commit on main `d59e13445`, five files of my label (`src/creatures/spider/draw.ts`, `src/creatures/spider/parts.json`, `tests/creatures/checks.ts`, `tests/creatures/spider.test.ts`, new `tests/creatures/spider-rows.test.ts`); offered, not handed in as green: the four have not run on it, and the lead checks it himself. It does not move the performer's whole take (STATED by read: `boxes()` is read by tests alone and the draw list is unchanged; the whole-take test passes on it; the take's hash was not computed again by me).

## What the commit changes

- `src/creatures/spider/draw.ts` (+29, -11): `boxes()` hands out `MeasuredBox`: `is: 'measure'`, no `standIn` key. They are the boxes the fight and its tests measure by; they were never in the draw list. The draw list is the one built file, as before. The comment that said the boxes' names "are no rows of ./parts.json" is set right.
- `src/creatures/spider/parts.json` (+28, -8): the rows `spider.legs` and `spider.fangs` read built, made by script, with the files and the script of the body's row.
- Every test line that moves. `tests/creatures/checks.ts`: line 9 (the import gains a type); in old lines 77, 122, 128, 157, 199, 604 and 743 the one word of the filter, so that the same boxes are picked; new `measuredFaults`. `tests/creatures/spider.test.ts`: line 17 (the import), the comments of lines 158 to 162, and ONE assertion, old line 164: the boxes went through the drawing contract's `faultsOf` and now go through `measuredFaults`.
- Why that one assertion is no weakening (STATED by read of `src/core/draw.ts`): `measuredFaults` holds every clause the contract held of a box (unit, part, part and piece once, place, a turn of length one within the same nearness, three sizes above zero) and is stricter in two (a piece must be named; the shape must be a box). One clause is turned round, by the ruling itself: the contract asked for the flag, the new check asks that it is not there.
- The new test, four tests: at every tick of the fight the one built file alone is handed in, no stand-in, every leg bone and fang bone set; the built file and each thinner file hold those bones as joints of the skin with triangles hanging on them; the rows name the files and the script, as the body's row; the measured boxes carry no flag, the drawing contract turns each away, and no file of code the rows name makes a stand-in. Its broken copies write the kind and the flag of a stand-in in test text only.

## Since my last report (2:41 PM MT, Dec 9)

- The note n3548 saved word for word; "by when" answered at 2:44 PM MT: by 3:40 PM MT. The offer was pushed at 3:01 PM MT.
- One commit, `b3ea4476b2cd9ec7a37ebcf1f65aa5fe81f83d43`, on the new branch. Named fetch of main (unmoved); no merge. Nothing drawn, no picture opened.

## Pictures (unmarked)

- `p1.jpg`, `p2.jpg`, `p3.jpg` are unchanged since my report of 10:04 PM MT, Dec 8.

## What comes next

1. I wait for the lead's check of the offer and his word on line 142; I change nothing on the branch meanwhile.
2. The sheets: nothing until the lead's word on the reader.
3. On the deputy's word: entry 588 and the merge of main into `agent/creatures`.

## Asks, one line each, with my recommendation

- `kit/05-ARCHITECTURE.md`, line 142: "The parts check passes only when the state is not `stand-in`, the hash changed since it was one, and no flagged pixel or code path remains. A relabel never passes." Against it, MEASURED in the register written in scratch (`standInSha256` of both rows, `tools/lib/parts-core.mjs`, line 257): `src/creatures/spider/draw.ts` was `09c9d2ef0ec472cba6708b9706bbab6f158e2797c496a50f7012f0179660b0c0` and is `7bf3899a1cb17e46141dfdafbd97c80bd5d6fb07fda1d027291bad3b9c402c5e`: changed. `src/creatures/spider/rig.ts` was `833fa4a1235c2a855a8907e4a91a21d32e5b98f53fe8550f140071d720ad96ea` and is the same: unchanged. The rig makes no stand-in, and I did not touch it to move a sum. Recommendation: the lead rules that the file which made the flagged boxes is the one whose sum must change; if he reads the line as every file, I name what the rig would honestly need and change nothing without his word. I found no line of the tool that compares the sums (UNKNOWN whether another check does).
- "No flagged pixel": not measured again, no draw was asked. The first offer's still of main `d59e13445` (preset `roots.rears`, tick 60) read 0 px of the measured boxes, and the draw list has not changed. Recommendation: it stands, unless the lead asks a still.
- The name of `spider.legs` ("two bones each", while the built file has three a leg): left as it is, same bytes as the first offer. Recommendation: the lead says whether the name moves; it is one line of my list.
- The sheets: the reader learns, by its owner (tools), the label of `creatures.<id>` and a unit whose area names several areas. RECOMMENDED, as in my report of 2:41 PM MT; with the lead.
- The merge of main into `agent/creatures`, held: as in my report of 2:41 PM MT. Recommendation unchanged: merge as it is, on the deputy's word.

## Slips (mine)

- Slip 414. After the cut of about 2:50 PM MT I took steps before the re-read: `tsc`, a run of the new test, two broken copies run red and put back, searches, and the start of the ten tests. No mail, commit or push was among them. Then the short re-read at 2:52 PM MT. Thirty-eight slips since the report of `7db45a79` (377 to 414); entry 588, held, will tell 410 to 414 in `src/creatures/REPORT.md`.

## Machine

- Free on the work disk at this report (MEASURED): 1028 MB of 25189 MB. Memory: 7047 MB available of 7957 MB. `oom_kill 7`.
