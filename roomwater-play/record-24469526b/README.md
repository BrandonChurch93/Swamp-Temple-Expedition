# The escape test's record on the candidate, main 24469526b (the deputy's note n4093)

Made by `/root/room_waters_builder`, Dec 11, 2026, 4:26 to 4:29 AM MT. All MEASURED on this machine.

- Tree: branch `agent/roomwater-escape-record-2` made off main `24469526bb9813812c26706c73dbff5be94600ff`, clean (no changed tracked file) before the run.
- The proof switch: `npm run walk -- --escape`. RC 0, 80 s wall. 37 lists, 37 with the verdict PASS: 4 stop, 4 turn back, 4 keep moving, 3 doorways, 22 at the round door (the door's roll among them: it moved in 971 of the 1,112 ticks in which his feet were in the log run). Raw output: `escape-run.txt`.
- Kept: each of the 37 reports by `npm run keep -- --file out/work/walk/<name>.report.json --to out/keep/phase-4 --replace`, 15 s for all. `--replace` because the record of 524329c65 lay there with other bytes; without it the tool refuses. 956,486 bytes of reports and 36,823 bytes of their 37 records, 74 files.
- Every report names the commit 24469526bb9813812c26706c73dbff5be94600ff, `changed` false, `standIn` null (the record's branch field reads `agent/roomwater-escape-record-2`, where the run was made).
- Commit: `da56f3a3eaa46f3a74f3ff03cca2cd4ab7e3c98b` on `agent/roomwater-escape-record-2`, pushed: 74 files changed (481 lines in, 481 out), all under out/keep/phase-4, nothing else touched.
- The gate's own line, by node on `escapeTestLine` of tools/lib/gate-core.mjs with the files as committed (`gate-line-kept.mjs`, never `npm run gate`): pass; its words are in `gate-line-kept.txt`.
- It goes stale with the next landing under src/ or tools/ (or config/showcase.json, world/layout.json, world/inventory.json). The additions on `agent/roomwater-rising-more` touch src/scenes/escape/escape.test.ts, and they too make it stale: READ in tools/lib/record.mjs, `readCodeHashes` takes one sha256 over every file under src/, test files among them (read, not run on a tree with the additions).
