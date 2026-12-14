# The keep, prepared and not landed (the lead's ruling U1, the deputy's note n4826)

Dec 13, 2026, 5:29 PM MST (written 5:31 PM). One commit on its own line, cut from main bd5306b0551f21230a57eeaf6c63a57edf274963:

**agent/roomwater-phase4-keep 1dde24c03e92902fe2c7d0e2ea4f8de844d7a25a** (pushed; not merged, not landed).

## What was done

- The command, once for each report (`keep.sh`, whole output `keep.txt`): `npm run -s keep -- --file out/work/walk/<name>.report.json --to out/keep/phase-4 --replace` for the 37 escape reports, and the same without `--replace` for the 60 reports of the log lists. 97 keeps, each RC 0, 44 s.
- The reports are the ones the run of 5:14 to 5:17 PM MST made at bd5306b05 on a clean tree (README.md here); none was made again. MEASURED: each of the 97 kept reports is the same bytes as the run's (`cmp`).
- The commit changes 194 files, all under `out/keep/phase-4`: 74 changed, 120 new. Nothing else: no code, test, config, world file or picture.
- Why `--replace`: main keeps 37 escape reports of the same names there, made on 7f69d6411. While one kept report of another head lies under `out/keep`, the gate's line reads not there, so a second folder beside the old would not have met the line. The old and the new reports differ in the block `record` alone (`kept-vs-fresh.txt`). The old bytes stay in git's history; their sizes and sums before the keep are in `keep-before.txt`.

## The files, with byte sizes (`keep-files.txt`: bytes, sha256, name, all 194)

| What | Files | Bytes |
|---|---|---|
| escape-*.report.json | 37 | 956,803 |
| escape-*.report.json.record.json | 37 | 36,675 |
| logs-start-NN.report.json (00 to 59) | 60 | 1,276,209 |
| logs-start-NN.report.json.record.json | 60 | 58,740 |
| in all | 194 | 2,328,427 |

A report is 21,054 to 27,925 bytes; a record 979 to 999.

## The gate's two lines at the new head, by node on the functions (`gate-lines.mjs`, `gate-lines-after-keep.txt`; the gate command was not run)

Before the keep, at bd5306b05, both read **not there** (`gate-lines.txt`). At 1dde24c03 both read **pass**, word for word:

- escapeTestLine: {"status":"pass","evidence":"the escape test in 4 rooms: 37 lists, 8 of walkers who stop or turn back and 3 of doorways, each set back by its room's water (11 set-backs in all), 4 of walkers who keep moving and 22 at the round door, none set back; the longest ran 1.49 min; each list's report kept under out/keep/ by npm run keep and committed, played on no stand-in world, by the tools, the code, the config and the layout the head holds"}
- logListsLine: {"status":"pass","evidence":"the log lists: 12 pass the three logs untouched (the kit asks at least 5 starts in a row) and 48 are hit and set back, by the walk tool's verdict and by each report's own counts; in a row: starts 1 to 6 of 60, 6 that follow each other 0.1 s apart; outside that row start 0 is hit; each list's report kept under out/keep/ by npm run keep and committed, played on no stand-in world, by the tools, the code, the config and the layout the head holds"}

## What the records hash, and what a later landing makes stale

READ in tools/lib/gate-core.mjs (keptListsLine, notOfTheHead, sameSince) and tools/lib/record.mjs (readCodeHashes); the values MEASURED in the 97 kept reports, the same in all:

- `record.code.commit` bd5306b0551f21230a57eeaf6c63a57edf274963, `changed` false.
- `record.code.hashes.tools`: 80 files, sha256 34fdc03dcc98a807d128813223039bbf2cb6c30bbf0cd37fafaa6f5acf73cd78. The hash is over every file under `tools/`, its path and its bytes.
- `record.code.hashes.src`: 444 files, sha256 60a33b693e116e25cdd8f67a49cc0d266a5831b5b29bac8ef8a6f5f5849ac596. The same over every file under `src/`.
- Three files held by git (`git diff --quiet <commit> HEAD --`): `config/showcase.json`, `world/layout.json`, `world/inventory.json`.

So both lines fall back to not there at any head where one file under `tools/` or `src/` is changed, added or gone (a comment counts, a note file counts, a file of another unit counts), or where one of those three files differs from bd5306b05. One stale report is enough: the line then counts none.
Not hashed, so they do not make the keep stale: `config/look.json`, `tests/`, `kit/`, `parts/`, `public/`, `references/`, `pipeline/`, `out/`.
The keep must therefore be the last landing before the gate is read, or be made again at that head: the lists run in 90 s and 34 s, the keeps in 44 s.

## What I believe is worse or unknown

- UNKNOWN: the tests at 1dde24c03 (none run); the whole gate (not run); walkLine (it asks the tests green and reads `out/work/walk`, which no commit holds: its reports must lie on the machine that reads the gate).
- The record beside each kept report (`*.record.json`, the keep tool's own) says `changed` true, since the keep tool writes it after it has copied the file. As on main before (the records of 7f69d6411 say the same). The gate reads the report's own record, which says false.
- The reports' `record.code.branch` reads "HEAD": they were made on the detached head, before the line was cut. No check reads it.
- All 60 log reports are kept, not the six the line needs: the line's own words then give the whole run.
