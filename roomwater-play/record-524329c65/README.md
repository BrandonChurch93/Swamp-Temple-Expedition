# The escape test's record on main 524329c65 (the deputy's note n4069, point 1)

Made by `/root/room_waters_builder`, Dec 11, 2026, 3:06 to 3:09 AM MT. All MEASURED on this machine.

- Tree: branch `agent/roomwater-escape-record` moved forward to main `524329c654a5efa4b328980637754c4c66e20bfd`, clean (no changed tracked file) before the run.
- `npm run walk -- --escape`: RC 0, 78 s wall. 37 lists, 37 with the verdict PASS: 4 stop, 4 turn back, 4 keep moving, 3 doorways, 22 at the round door (the door's roll among them: it moved in 971 of the 1,112 ticks in which his feet were in the log run). Raw output: `escape-run.txt`.
- Kept: each of the 37 reports by `npm run keep -- --file out/work/walk/<name>.report.json --to out/keep/phase-4`, 15 s for all. 956,412 bytes of reports and 36,786 bytes of their 37 records, 74 files.
- Every report names the commit 524329c654a5efa4b328980637754c4c66e20bfd, `changed` false, `standIn` null (the record's branch field reads `agent/roomwater-escape-record`, where the run was made).
- Commit: `351f9c65291b7b902fdb6a9dc0bc0083bd45c92d` on `agent/roomwater-escape-record`, pushed: 74 files added, all under out/keep/phase-4, nothing else touched.
- The gate's own line, by node on `escapeTestLine` of tools/lib/gate-core.mjs with the files as committed (`gate-line-kept.mjs`, never `npm run gate`): pass; its words are in `gate-line-kept.txt`.
- It goes stale with the next landing under src/ or tools/ (or config/showcase.json, world/layout.json, world/inventory.json), and is made again before the publish gate.
