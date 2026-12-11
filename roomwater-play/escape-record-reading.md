# The escape test's record: what was read (nothing run)

Room waters' builder, Dec 11, 2026, 1:56 AM to 2:05 AM MT, on the deputy's note n4031. READ at main 3be963e78 by
`git show`; no command of the repo was run, no file made. Every line below is READ from the code unless it says otherwise.

## Which command makes the report, and where

- `npm run walk -- --escape` (src/walk/run-walk.mjs, `if (flags.escape)`). It draws nothing and opens no page.
- For each list of src/walk/escapelists.ts it writes, under out/work/walk/ (git ignores out/work/):
  `lists/<name>.json` (the inputs), `<name>.report.json` (the report) and `<name>.take.json`.
- Names: `escape-<cause>-stops`, `escape-<cause>-turns-back`, `escape-<cause>-keeps-moving` for the causes 3, 4, 5, 6
  of danger.causes (unit `escape`); `escape-doorway-<cause beyond>`; `escape-round-door-<place>`.
  36 reports by the count the deputy gives (12, 3, 21).
- A report is: `record` (tools/lib/record.mjs makeRecord: tool, when, code { commit, short, branch, changed, hashes
  { tools, src } }, machine, inputs), the walk's report (format `walk-report/1`, take, endedIn, counts, setBacks,
  cueTimes, steps, and `state`, the whole end state of the world), `standIn: null`, and the block `escapeList`
  (name, walker, room, verdict PASS or FAIL with why, inputsSha256, setBacks, caughtAtTick and more).

## What npm run keep does with it

- `npm run keep -- --file out/work/walk/<name>.report.json --to out/keep/<folder>`, once for each report (tools/keep.mjs).
- It copies the file to `out/keep/<folder>/<name>.report.json` and writes `<that>.record.json` beside it: tool `keep`,
  kept, from, sha256, bytes, and the words that no record lay beside the output. It refuses a place git ignores, a
  file over repo.maxFileMb (50), and a file there already with other bytes unless --replace.
- It commits nothing: the two files are staged and committed by hand.
- The test (tests/tools/gate-phase4.test.mjs) uses the folder out/keep/phase-4; the gate takes any folder under out/keep.

## What the gate reads (tools/lib/gate-core.mjs, escapeTestLine, keptListsLine, keptWalkReports, notOfTheHead)

- Every committed `out/keep/**.record.json` of the tool `keep` whose kept file ends `.report.json`, is committed, has
  the sha256 its record names, and is of the format `walk-report/1` with the block `escapeList`.
- A report counts only where: `record.code.changed === false` (no tracked file differed when the walk ran);
  `record.code.hashes.tools.sha256` and `.src.sha256` equal the head's (one sha256 over every file on disk under
  tools/, one over every file under src/: paths and bytes); `git diff --quiet <record.code.commit> HEAD --
  config/showcase.json world/layout.json world/inventory.json` says nothing changed; `standIn` is not set.
  Else the line reads not there (waits); it does not fail.
- Then: every block gives name, verdict PASS, inputsSha256; a walker who stops, turns back or goes through a doorway
  has a set-back of his room's cause in the report's own set-backs; one who keeps moving or stands at the round door
  has none; each of the four rooms has its three walkers; three doorways; two or more lists at the round door.
- The pass line gives the numbers: rooms, lists, set-backs in all, the longest take.

## What makes the record stale (it then waits, and must be made again)

- Any landing that changes, adds or removes any file under src/ or under tools/ (test files there too).
- Any landing that changes config/showcase.json, world/layout.json or world/inventory.json.
- A stray file on disk under src/ or tools/ on the machine the gate runs on (the hash is over the disk, not git).
- Not by itself: tests/, kit/, public/, references/, sound/, parts/, out/.
- So it is to be made last, on a clean tree, at a commit main holds, and the commit of the 72 files touches only out/keep.

## Files that would be committed

- 72: 36 `out/keep/<folder>/escape-*.report.json` and 36 `...report.json.record.json`.
- Size: UNKNOWN until made. A keep record is about 1 KB (RECKONED). A report holds the world's whole end state, so
  its size cannot be reckoned from the code; `npm run walk -- --escape` alone would show it, in out/work, which git ignores.

## Picture, score, judgement

None. The walk plays inputs with no drawing; PASS or FAIL is the tool's own; keep copies bytes; the gate compares
hashes and counts. NEVER npm run gate (it builds and runs the whole suite); it is not needed to make the record.
