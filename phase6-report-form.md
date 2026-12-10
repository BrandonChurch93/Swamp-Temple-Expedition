# perform: the form of the whole take's report for the gate's line 6.3

A paper, no code. Written 6:48 PM MT, Dec 9, 2026 (the clock), on the deputy's note n3623, point 3. Nothing is kept under `out/keep`, nothing is committed there, and no line of `src/perform/` is changed for this before the lead says so.

The lead's word of 6:11 PM MT, as the deputy gave it: "5. 6.3: the performer's own tool's report of the whole take, kept under out/keep with the take file's sha256, held to the head. src/perform/REPORT.md is no record. The performer names the report's form, through the deputy."

## What the tool writes today (MEASURED on `main` `6a982c0a5`)

`npm run perform -- --take whole` (`src/perform/run-perform.mjs`) plays the whole take with no drawing and writes three files into the folder `performer.build.takesFolder` names (`out/work/takes/`, which git ignores):

- `whole.inputs.json`: the list of the inputs of every tick (`walk-inputs/1`).
- `whole.take.json`: the take (`walk-take/1`); the list and the take carry no time and no machine, so the same seed writes the same bytes.
- `whole.take.record.json`: `record` (as `tools/lib/record.mjs` makes it: tool, when, commit, whether the tree had changes, one sha256 over `tools/` and one over `src/`, the machine), `list`, `take`, `length`, `endedIn`, `counts`.

It prints its lines (how far along the route the take came, its length against `walk.minPlayMinutes`, the skins of the dressed creatures, the hands inside his own body) and exits 1 only where a dressed creature's skin meets him.

What is missing for 6.3, said plainly: today's record holds no sha256 of the take file, no sum of the config or of the layout, and no verdict; what the tool found is only printed. So no file the tool writes today can serve the line. The form below is what the same command would write as a fourth file; it needs code of mine, which waits for the lead's word.

## The form I name

- **Command:** `npm run perform -- --take whole`: the same command, no new one and no new flag. The report is written on every run of the whole take, also where the verdict is FAIL (the file is written first; the exit code is 1 on FAIL, as today for the skins).
- **File:** `out/work/takes/whole.report.json`, beside the take (the take's name from `performer.build.wholeTake`, then `.report.json`, so that the reader the gate already has for the walk tool's kept reports finds it by its ending).
- **Kept as:** `out/keep/phase-6/whole.report.json` with the keep command's own record beside it, by `npm run keep -- --file out/work/takes/whole.report.json --to out/keep/phase-6` (`out` is one of `tools.keep.folders`). The folder's name is the tools' to choose. Who keeps and commits it is the lead's to say.
- **Format word:** `perform-report/1` (a new one; the walk tool's own format word stays the walk's).

### The fields

| field | type | what it says |
|---|---|---|
| `format` | string | `perform-report/1` |
| `record.tool` | string | `perform` |
| `record.when` | string | the time of the run, MT, from the clock |
| `record.code.commit` | string, 40 hex | the commit the tree stood on |
| `record.code.changed` | boolean | whether the tree had changes then; `true` is no record of any head |
| `record.code.hashes.tools` | `{ files: integer, sha256: string }` | one sum over every file under `tools/` |
| `record.code.hashes.src` | `{ files: integer, sha256: string }` | one sum over every file under `src/` |
| `record.machine` | object | platform, cores, memory, node: as every record of the tools carries it |
| `record.take`, `record.seed` | string; integer, only where a seed was given | what the command was given |
| `madeFrom.config` | `{ path: string, sha256: string }` | `config/showcase.json` and the sum of its bytes |
| `madeFrom.layout` | `{ path: string, sha256: string }` | the file `world.layout.path` names and its sum |
| `madeFrom.inventory` | `{ path: string, sha256: string }` | the file `world.inventory.path` names and its sum |
| `madeFrom.keptTake` | `{ path: string, sha256: string }` | `tools/kept-take.json` as it lay in the tree, and the sum of its bytes |
| `madeFrom.skins` | `{ measured: boolean, files: { path, sha256 }[] }` | the built body files the creatures' measure read, each with its sum; `measured: false` where the tree has no such measure |
| `wholeTake.name` | string | the take's name (`performer.build.wholeTake`) |
| `wholeTake.verdict` | `"PASS"` or `"FAIL"` | the tool's own word on this take |
| `wholeTake.why` | string[] | empty on PASS; on FAIL one line for each reason of the list below, with its number or tick |
| `wholeTake.takeFile` | string | the take file's path from the root |
| `wholeTake.takeSha256` | string, 64 hex | **the sha256 of the take file's bytes** (today: `8c73f1fa9c81...3322` on `main`) |
| `wholeTake.takeBytes` | integer | its size |
| `wholeTake.takeSum` | string, 64 hex | the take's sum in the form `tools/kept-take.json` holds (the take as the page loads it, written on one line with ordered keys), made by the tools' own function, not by a copy of mine |
| `wholeTake.keptTake` | `{ ticks: integer, sha256: string, same: boolean }` | what `tools/kept-take.json` holds, and whether this take's ticks and `takeSum` are the same |
| `wholeTake.inputsFile`, `inputsSha256`, `inputsBytes` | string, string, integer | the list of inputs the take was played from |
| `wholeTake.preset`, `seed` | string, integer | where the take starts and its seed |
| `wholeTake.length` | `{ ticks, seconds, minutes, tickHz }`, numbers | the take's length |
| `wholeTake.frames` | integer | the take's count of frames |
| `wholeTake.minPlayMinutes`, `short` | number, boolean | `walk.minPlayMinutes` and whether the take is under it |
| `wholeTake.route` | `{ acts: integer, of: integer, endedIn: string, stoppedAt: string or null, why: string or null, passedOver: string[] }` | how far along the route the take came; `stoppedAt: null` is the whole route |
| `wholeTake.endedIn` | `{ tableState, feet, headingDeg, gait, waterYM, setBackPoint, flashTicks }` | where and how he stands at the end |
| `wholeTake.counts` | `{ cues, tableSteps, setBacks, touches, refused }`, integers | the events of the take |
| `wholeTake.setBacks` | object[] | each set-back with its tick |
| `wholeTake.cueFaults` | string[] | each cue that came against its time |
| `wholeTake.stoppedSteps` | `{ step: integer, do: string, end: string, ticks: integer }[]` | each step of the list that did not end `done` |
| `wholeTake.skin` | `{ measured: boolean, lines: string[], faults: string[] }` | the skins of the dressed creatures against his body |
| `wholeTake.body` | `{ lines: string[] }` | the hands inside his own body: a measure that fails nothing (the lead's ruling of Dec 3, 2026, 9:48 PM MT) |

Every number in it is read from `config/showcase.json` or measured in the run; none is a literal of mine.

## What ties it to the head

- `record.code.commit` and `record.code.changed`: the commit, and that the tree had no changes.
- `record.code.hashes.tools` and `.src`: held to the sums the head's own folders give (the take is made by code under `src/`; the record and the take's sum by code under `tools/`).
- `madeFrom.config`, `.layout`, `.inventory`: held to the sums of those files at the head.
- `madeFrom.keptTake` and `wholeTake.keptTake`: the take's ticks and sum against `tools/kept-take.json` at the head.
- `wholeTake.takeSha256`: the take file itself. The take is not kept (20,458,159 bytes; my recommendation): anyone makes it again with the command on the head and compares the sum. If the lead wants the file kept too, it is under `repo.maxFileMb`.
- The keep command's record beside the kept file holds the kept file's own sha256.

## What in it would read as not passed

**Not a record of the head (the line waits):** no such file kept and committed; `record.code.changed` is `true`; the commit is no commit; a sum of `tools/`, `src/`, the config, the layout or the inventory is not the head's; the kept file's bytes are not the ones its keep record names.

**Broken (the line fails):** another `format`; no block `wholeTake`; `verdict` neither PASS nor FAIL; `takeSha256`, `takeSum` or `inputsSha256` missing or no 64 hex; `verdict` PASS with a `why` that is not empty or with one of the reasons below true in the fields (the gate can read the fields itself and need not take the word).

**FAIL by the tool (the line fails), each named in `why`:**
1. `route.stoppedAt` is not null, or `route.acts` is under `route.of`: the take ends before the route's end.
2. `short` is true: the take is under `walk.minPlayMinutes`.
3. `skin.faults` is not empty: a dressed creature's skin meets him (the one reason the command fails for today).
4. `cueFaults` is not empty: a cue came against its time.
5. `keptTake.same` is false: the take is not the one `tools/kept-take.json` holds.

**Open, for the lead's word (ask AF; my recommendation in each):** whether `counts.setBacks` over 0, `counts.refused` over 0, a step in `stoppedSteps`, or an act in `route.passedOver` makes the verdict FAIL. Today's whole take has 0 set-backs and 0 refused (MEASURED, 4:55 PM MT on batch17's head); whether the kit names any of the four as a failing is UNKNOWN to me as I write. I recommend: set-backs and refused over 0 FAIL; `stoppedSteps` and `passedOver` are written and fail nothing until the lead names them.

## What I do not know

- Whether the creatures' measure can name the built files it read, for `madeFrom.skins.files`: UNKNOWN; it is the creatures' file. Without it the field carries `measured` alone and the skins are tied to the head by the sum over `src/` only as far as they lie there.
- Whether the walk tool's reports carry a word for a stand-in world that mine should carry too: I found none in `src/walk/play.ts` on `lead/batch18` `383553163`; the gate reads a field `standIn` in a kept walk report. If the tools want it in mine, I add `standIn: string or null` on their word for what fills it.
- The gate's own reading of 6.3 is the tools' and the lead's; this paper names the file, not the check.

## What it would cost, when the lead says so

One change in `src/perform/run-perform.mjs` and its helper under `src/perform/` (mine alone), test lines in `src/perform/perform.test.ts`; no file under `tools/`, `config/`, `kit/` or `world/`. The take's bytes do not move by it.
