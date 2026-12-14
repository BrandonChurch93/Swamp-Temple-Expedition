# Phase 4's checks that need no picture, on main bd5306b05

For the deputy's note n4816 (Dec 13, 2026, 5:09 PM MST). Run Dec 13, 2026, 5:13 to 5:18 PM MST, by the room waters builder.
Nothing of main was changed, nothing kept under `out/keep`, nothing mended, no test edited, nothing removed. No picture was drawn or opened. `npm run gate` and the tests were not run.

Head: `bd5306b0551f21230a57eeaf6c63a57edf274963` (tree `1a2b9948ffee6ae0671b26dc06fb994e39804500`), a fresh worktree `/home/user/workspace/phase4-bd5306b05`, detached; `git status --short` 0 lines before every step and at the end.
The kit's sentence (kit/08-BUILD-ORDER.md, Phase 4, Done when): "the escape test of step 2 recorded with its numbers; `npm run walk` still ends in the last state, and every set-back list still ends where it should; the log lists green again on the built `logrun`."

## The four

Every figure below is MEASURED in this run unless it is marked otherwise. Each command ran alone, one after the other (`run.sh`, `times.txt`).

| # | Check | Result | Command as run | Count | Seconds |
|---|---|---|---|---|---|
| 1 | The escape test of step 2 | PASS, RC 0 | `npm run walk -- --escape` | 37 of 37 lists held: 4 stop, 4 turn back, 4 keep moving, 3 doorways, 22 at the round door (21 places 0.1 m apart and the door's roll) | 90 |
| 2 | `npm run walk` ends in the last state | PASS, RC 0 | `npm run -s perform -- --take whole`, then `npm run -s walk -- --inputs out/work/takes/whole.inputs.json` | 1 list: ended in `escape.away` after 41,394 ticks (11.50 min), 0 set-backs, 519 cues, 209 steps of the table, 0 refused | 60 + 30 |
| 3 | Every set-back list ends where it should | PASS, RC 0 | `npm run walk -- --set-backs` | 7 of 7 lists, one for each cause of `danger.causes` | 26 |
| 4 | The log lists | PASS, RC 0 | `npm run walk -- --logs` | 60 of 60 lists by the tool's verdict: 12 untouched, 48 hit; longest row untouched 6, from start 1; start 0, outside it, is hit and ends on the sill | 34 |

No FAIL: no list, tick or line to name.

### 1. The escape test, with its numbers (`1-escape.txt`, `reports-say.txt`, `reports/escape-*.report.json`)

- The tool's last lines: "stops oooo, turns back oooo, keeps moving oooo, doorway ooo, round door ooooooooooooooooooooo"; "the corridor's walls end at z -1; the last gap is 0.5 m wide, its middle at x -1.25; PASS"; "the round door moved in 971 of the 1112 ticks in which his feet were in the log run; PASS".
- Set-backs in all 11 (the 8 who stop or turn back and the 3 doorways, each by its own room's water); the 4 who keep moving and the 22 at the round door: none set back. Longest list `escape-5-keeps-moving`, 5,348 ticks (1.49 min).
- The door's roll: first roll at tick 74 (feet z -12.14), last at tick 1,044 (feet z -1.15), through at tick 1,207; rolled 2.6 m in the run, 0 ticks beyond it, 0 ticks back.
- Set back at tick: heart 1,192 (stops and turns back); flooded room 2,627; hall of roots 2,675; log run 2,058; doorways 2,568, 3,060, 3,394.
- Against the last record (main 7f69d6411, batch 133, Dec 11; `roomwater-play/record-7f69d6411/escape-run.txt`): all 199 lines the tool printed are the same, letter for letter (`diff` of the `walk:` lines: 0 lines differ). The 37 reports main keeps under `out/keep/phase-4` (made on 7f69d6411) are the same as this run's in everything but the block `record` (`kept-vs-fresh.txt`: the same 37, differing 0). The run took 90 s; it took 80 s then.

### 2. The whole route (`2a-perform.txt`, `2b-walk.txt`, `2c-take.txt`, `reports/whole.inputs.report.json`)

- `npm run walk` with no list plays nothing ("walk: no list"), so the list is the performer's whole take, made at this head by `npm run -s perform -- --take whole` (RC 0: "77 of the 77 acts of the route come past: the whole route"; "the whole take runs 11.50 min; walk.minPlayMinutes is 10: not short").
- The last state is the one `src/walk/WALK.md` names: "ends in `escape.away`". The walk ended in `escape.away` at [6.221, -1.100, 50.243].
- First entered: `landing` 0, `boardwalk` 2,913, `crossing` 5,365, `causeway` 8,605, `gate` 11,217, `logrun` 14,095, `roots` 16,018, `flooded` 24,766, `sideroom` 28,275, `heart` 31,594, `escape` 34,502.
- One step more than asked, read only: `npm run -s take -- --file out/work/walk/whole.inputs.take.json`, RC 0: "kept take: THE SAME: 41394 ticks, sum eeab9203f7c7b473936bfbb3081c34805e401ac309279fe1bd1cb00e2124ca8c, as tools/kept-take.json keeps it".

### 3. The set-back lists (`3-set-backs.txt`, `reports/set-back-*.report.json`)

| List | Ended in | At tick | Should end in |
|---|---|---|---|
| set-back-0-boardwalk.end | boardwalk.end | 35 | boardwalk.end |
| set-back-1-logrun.sill | logrun.sill | 68 | logrun.sill |
| set-back-2-roots.cutWebs | roots.cutWebs | 586 | roots.cutWebs |
| set-back-3-escape.altar | escape.altar | 1,192 | escape.altar |
| set-back-4-escape.farDoor | escape.farDoor | 2,194 | escape.farDoor |
| set-back-5-escape.stairTop | escape.stairTop | 2,675 | escape.stairTop |
| set-back-6-escape.hallDoor | escape.hallDoor | 2,058 | escape.hallDoor |

The tool's last line: "walk: every set-back list ended where it should." Each list holds one set-back, of its own cause; all 7 causes of `danger.causes` have a list that takes their set-back.

### 4. The log lists (`4-logs.txt`, `reports/logs-start-*.report.json`)

- 60 starts, 0.1 s apart; in their order (o untouched, x hit): `xooooooxxxxxxxxxxxxxxxxxxxxxxxxooooooxxxxxxxxxxxxxxxxxxxxxxx`.
- The tool's last line: "the longest row of starts that follow each other and pass untouched is 6, from start 1; start 0, outside it, is hit and ends on the sill; PASS." The test's number is five.
- All 48 hit lists ended in `logrun.sill`; all 12 untouched lists ended in `logrun.past` with 0 touches and 0 set-backs.
- "the built `logrun`": every one of the 105 reports says `standIn` null. READ in `parts/PARTS.json` at this head: all 21 parts of `logrun` are `built`. (Four parts of other units are `stand-in` there: three of `roots`, one of `escape`, the torrents through the side walls of the hall.)

## The reports, read by code (`judge.mjs`, `reports-say.txt`)

105 reports in `out/work/walk` (37 + 1 + 7 + 60), every one `walk-report/1`, commit `bd5306b0551f21230a57eeaf6c63a57edf274963`, `changed` false, `standIn` null. Held against the rules the gate's own lines state (tools/lib/gate-core.mjs: walkLine, escapeTestLine, logListsLine), without the part that asks the tests green and the part that asks a keep: 0 faults.

## What is worse or unknown

1. WORSE, MEASURED (`gate-lines.mjs`, `gate-lines.txt`; node on the two functions, never the gate command): at bd5306b05 the gate's own lines for the escape test and for the log lists both read **not there**, not pass.
   - escapeTestLine: "waits for the walk tool's kept report of the escape test's lists under out/keep/, made from what the head holds: out/keep/phase-4/escape-3-keeps-moving.report.json: tools/ is not as it was when it was made ... (0 list(s) count so far)". The 37 reports main keeps are of 7f69d6411.
   - logListsLine: "none of the 37 report(s) of npm run walk kept there carries the block `logList`". No log list's report is kept on main at all.
   - The lists themselves pass at this head; what lacks is the keep and its commit (`npm run keep -- --file <each report> --to out/keep/<folder>`, then a commit), which the note told me not to make. The reports of this run are here under `reports/` for whoever makes it; a keep must be made anew at the head that lands it, since the gate holds each report to the head's own `tools/` and `src/`.
2. UNKNOWN: whether the tests are green at this head. walkLine passes only with them ("where each set-back list ends is held by the walk's own tests"). I ran no test.
3. UNKNOWN: the whole Phase 4 gate. I did not run it and read only the three lines above.
4. NOT RUN, not asked: the person at the desktop (`npm run walk -- --person`, with `--lists`, `--pace`, `--page`).
5. The worktree is not whole: `references/drafts` (88 files, 548 MB) is not checked out (marked skip-worktree), for the disk. READ before (Dec 12): no step of the walk reads it. `references/approved` is checked out.
6. No build was made (`dist/` is not there). The walk loads its TypeScript through Vite's runner and reads no built site; a build (RECKONED 345 MB) was not needed by any list.
7. `npm ci` gave 118 packages in 8 s, RC 0 (`npm-ci.txt`), run as `npm ci --prefer-offline --no-audit --no-fund`; the lock is the same file as on 2b21255fb (sha256 677ffa2e...).
8. One machine, one run of each: 4 processors, node v20.20.2, linux x64. Whether another machine gives the same ticks was not measured here.

## Disk

MEASURED, free MB on the work disk / the memory disk: before 2,298 / 3,593; after the checkout 1,269; after `npm ci` 950; after the escape lists 926; after the logs 919; after perform 883; after the walk 836; at the end 833 / 3,593. The least sampled in the run was 836 (`disk-samples.txt`, every 5 s). The line is 500 / 2,000.
The tree `/home/user/workspace/phase4-bd5306b05` stands (1,462 MB with `node_modules` 320 MB and `out/work` 114 MB); I remove nothing.

## Files

- `run.sh`, `times.txt`, `disk-samples.txt`, `npm-ci.txt`: how it ran.
- `1-escape.txt`, `2a-perform.txt`, `2b-walk.txt`, `2c-take.txt`, `3-set-backs.txt`, `4-logs.txt`: the whole output of each command, both streams, with its RC and seconds.
- `reports/`: the 105 reports the tool wrote. `lists/`: the 104 lists it made and played.
- `judge.mjs`, `reports-say.txt`; `gate-lines.mjs`, `gate-lines.txt`; `kept-vs-fresh.txt`.
- `whole.take.record.json`: the record of the performer's take. `big-files-not-pushed.txt`: size and sha256 of the three large files left on the machine (the inputs 20 MB, the performer's take 21 MB, the walk's take 48 MB).
