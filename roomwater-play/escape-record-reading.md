# The escape test's record: what was read (nothing run)

Room waters' builder, Dec 11, 2026, 1:55 AM to 1:58 AM MT, on the deputy's note n4031. READ at main 3be963e78 by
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

# The measure (deputy's note n4035), Dec 11, 2026, 1:59 AM to 2:02 AM MT

MEASURED in a fourth checkout, branch agent/roomwater-escape-record at main 3be963e78 with no commit of its own, tree
clean (git status --porcelain: 0 lines before and after), own npm ci. Written into out/work/walk only (git ignores it).
Nothing staged, nothing kept, nothing under out/keep but what main holds (batch-15).

| What | Run 1 | Run 2 |
| --- | --- | --- |
| `npm run walk -- --escape` | RC 0 | RC 0 |
| Seconds | 76.3 | 77.2 |
| Lists PASS | 36 of 36 (stops 4, turns back 4, keeps moving 4, doorway 3, round door 21) | 36 of 36 |
| Reports | 36, 927,238 bytes summed | 36, 927,238 bytes |
| Largest, smallest | 27,726 bytes (escape-round-door-02.report.json), 22,810 | the same |
| In each report | record.code.changed false, commit 3be963e78..., standIn null | the same |

Run 2 against run 1: with `record.when` taken out, all 36 reports are the same (sha256 over the JSON, keys sorted).
The files' own sha256 differ in all 36, by `record.when` alone ("Dec 11, 2026, 1:59 AM MT" and "... 2:01 AM MT"):
the time is written to the minute. The bytes of each are equal in length.

What the 72 kept files would weigh: 927,238 bytes of reports MEASURED, and 36 records of npm run keep, not made,
RECKONED at about 1 to 2 KB each: under 1 MB in all. The largest file is far under repo.maxFileMb (50).

The walk's last lines: "4 rooms ...; 3 doorways; 21 places at the round door, 0.1 m apart" and "the corridor's walls
end at z -1; the last gap is 0.5 m wide, its middle at x -1.25; PASS."

# The round door's three clauses (second reading, by git show at 3be963e78; nothing run)

The kit (kit/08-BUILD-ORDER.md, Phase 4, step 2): the round door "rolls as he comes down the log run, is down to its
last gap as he reaches it, and shuts behind him once he is through".

1. "rolls as he comes down the log run": held in two halves, by no one case whole.
   - src/scenes/gate/gate.test.ts, "rolls the door shut after the walker in the escape: by where he is, to its last gap
     and never back": the share by place with the config's own numbers (units.gate.build.shut: aside at fromInsideM 12,
     half way between, at the gap at atGapInsideM 1), and tick by tick that it follows him in and never rolls back.
     But the tick-by-tick walk is made with the stretch moved onto the gate's own sill (a changed copy of the config),
     not in the log run.
   - src/scenes/escape/door.test.ts, "is walked from the far end of the log run through the last gap: the door rolls
     shut after the walker, the gate reports him through once, the door slams, and the escape reports nothing of it":
     in the whole world with the config as it is: aside at the far end, then rolling shut, then at the last gap, in
     that order and never back.
   - UNHELD: that the rolling lies in the log run. No case says that his feet stand inside the log run's bounds while
     the door stands "rolling shut", nor that 12 m to 1 m inside the door is the log run. READ and RECKONED from the
     numbers: the door's opening lies at z 0, the log run from z -13 to z -1, so 12 m to 1 m inside is z -12 to z -1:
     the numbers are right, and nothing holds them there. The walk's lists do not either: their round-door lists
     start at the end of the corridor's walls, where the door is at its last gap already.
2. "is down to its last gap as he reaches it": held. door.test.ts, the same case ("before the gap the door stands at
   its last gap", the gap no narrower than the body, and he is not reported through before he is through);
   gate.test.ts, the same case as above (at atGapInsideM the share is 1, "at the last gap"); and
   src/scenes/escape/gap.test.ts, "term 1: ... where a body meets it the door stands at its last gap".
3. "shuts behind him once he is through": held. gate.test.ts, "lets the walker through the last gap, reports him
   through once, and slams the door shut behind him for good"; door.test.ts, the same case as in 1 (slamming, then
   shut for good, and shut it leaves less than the body's width).

The smallest case for what is unheld, in src/scenes/escape/door.test.ts (the escape's file; the door stays the gate's
and is only read): on the walk that case makes already, for every tick his feet stand inside the log run's bounds
(boundsOf(room.area), which the file has), note how the door stands and its offset. Hold: aside at the first such
tick; "rolling shut" at some such tick; the offset never grows; at the last such tick it stands "rolling shut" or
"at the last gap" with the share by place at least what closedShareAt gives there. And a broken copy: a world whose
units.gate.build.shut.fromInsideM is brought to the door's sill (as gate.test.ts does), where the door does not move
while he is in the log run, is named. Nothing of it is built.
