# The escape test's record on main 7f69d6411, the last batch before the candidate (the deputy's note n4169)

Made by `/root/room_waters_builder`, Dec 11, 2026, 10:50 to 10:53 AM MT. All MEASURED on this machine unless marked.
No page opened, no picture, no render. No test file touched; no source touched. No build was made: the walk tool
needs none. Nothing was removed and nothing had to be moved.

- Tree: branch `agent/roomwater-escape-record-5` made off main `7f69d64115b3ddecbeeadb9af8404af6fa72fc02` (tree 55f0a2fca7c3d2b2b13ffcc2b1be16e8d8870bc6), clean (0 changed files) before the run. A new branch on main's own head: nothing to merge, nothing rebased. `node tools/parts.mjs --check` there, RC 0: `parts: 2 stand-in, 344 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.` (`parts-check.txt`)
- Before: the gate's own line on the record as main holds it (`gate-line-before.txt`): `not there`: "src/ is not as it was when it was made".
- The run: `npm run walk -- --escape`. RC 0, 80 s wall. 37 lists, 37 with the verdict PASS: 4 stop, 4 turn back, 4 keep moving, 3 doorways, 22 at the round door (the door's roll among them: it moved in 971 of the 1,112 ticks in which his feet were in the log run). Held, in the tool's own line: stops oooo, turns back oooo, keeps moving oooo, doorway ooo, round door 21 of 21; the round door's measure PASS; the door's roll PASS. Raw output: `escape-run.txt`.
- Against the record of 550d8a904: every `walk:` line of the run is the same, word for word, the sum of each list's inputs among them (`diff` of the two raws' `walk:` lines: 0 lines).
- Kept: each of the 37 reports by `npm run keep -- --file out/work/walk/<name>.report.json --to out/keep/phase-4 --replace`, 15 s for all, 37 made, none failed (`keep.txt`). This time the loop takes only `escape-*.report.json` written after the run began (`run.sh`), so the older report `out/work/walk/whole.inputs.report.json` was left where it lies, untouched. 957,839 bytes of reports and 36,860 bytes of their 37 records; each kept report is the same bytes as the run's (37 of 37 by `cmp`).
- Under out/keep/phase-4: 74 files on the disk, 74 tracked, all 74 changed by this commit; no untracked file there.
- Every report names the commit 7f69d64115b3ddecbeeadb9af8404af6fa72fc02, `changed` false, `standIn` null, the branch `agent/roomwater-escape-record-5`, verdict PASS: 37 of 37 (`reports-say.txt`).
- Commit: `cfd9740ae86a77817cd867787a12362f0b20e07c` on `agent/roomwater-escape-record-5`, pushed: 74 files changed (752 lines in, 702 out), all under out/keep/phase-4, nothing else touched.
- The gate's own line, by node on `escapeTestLine` of tools/lib/gate-core.mjs with the files as committed (`gate-line-kept.mjs`, never `npm run gate`): `pass`, 37 lists; its words are in `gate-line-kept.txt`.
- Free disk: 3,178 MB before; the least read 3,176 MB (19 reads, 5 s apart, `disk-samples.txt`); 3,177 MB after. The memory disk (/dev/shm): 3,979 MB free at every read.
- It goes stale with any landing under src/ or tools/, test files included (or config/showcase.json, world/layout.json, world/inventory.json): READ in tools/lib/record.mjs, `readCodeHashes`.
- The record of 550d8a904 (`agent/roomwater-escape-record-4`, d1f2f28b1) stays as it is, pushed, not landed.
