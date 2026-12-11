# n4158: ASK 26 on the floors' branch, terms 4, 7 and 8

Written 9:31 AM MT, Dec 11, 2026, by far (the agent scenes_far_builder). It adds to `records/n4141/README.md` and changes nothing in it.
Nothing here is called approved or finished: his eye judges. No look round, no picture opened, no film render, no paid call.

## The ruling

ASK 26 is the lead's ruling of Dec 11, 2026, 9:17 AM MT, sent in the deputy's note n4158. It is not Brandon's word. His veto reverts it: the old line back, floor 3 back to waiting.

## Heads (MEASURED)

| What | Head |
| --- | --- |
| `agent/scenes-far-floors` | `8d2823b0855c7bf4c877832d091146e2115b0c3b`, pushed. It is `0c22693f3` plus one commit: `src/scenes/flooded/made-stray.test.ts`, 98 lines in, 0 out, no other file. |
| main merged in | `c7636729f50b7cee7ba66a73c1c8f55e42f00fb2` |
| proof | `agent/scenes-far-proof` `bad2b30ccf9dc02cf518cb8020262880da801e9a`, folder `n4158/`, 30 files |

## Term 5: the lines before and after (MEASURED, commit `7aa28c310`)

`src/scenes/flooded/made.test.ts`, the case "keeps a row for each made file handed in ... a broken row is caught". 10 lines in, 1 out.

Before, line 293:

```ts
    expect(builtFaults(file.parts.map((row, i) => (i === grey ? { ...row, state: built } : row)))).not.toEqual([]);
```

After, lines 293 to 302:

```ts
    // A row that no made file is handed in for: a live one while the room has one (it had one until its third joined
    // floor was made), else a copy in memory of the first made row under an id that no file is handed in for, read as
    // the stand-in it would be. The copy is read by the same check as the file's rows, and is clean. The file on disk
    // is never written. Same sentence as before: such a row, called built, is caught.
    const spare = { ...file.parts[first], id: `${file.parts[first].id}, a copy that no made file is handed in for`, state: waits, madeOf: { by: waits, files: [drawFile] } };
    const greyRows: typeof file.parts = grey > -1 ? file.parts : [...file.parts, spare];
    const greyAt = grey > -1 ? grey : greyRows.length - 1;
    expect(builtFaults(greyRows)).toEqual([]);
    expect(handedIn.some((r) => r.part === greyRows[greyAt].id) || waterParts.includes(greyRows[greyAt].id)).toBe(false);
    expect(builtFaults(greyRows.map((row, i) => (i === greyAt ? { ...row, state: built } : row)))).not.toEqual([]);
```

- Term 1: line 298 keeps the live row where one waits (`grey > -1`), and adds the copy only where none does.
- Term 2: the copy is a value of the case. Neither `src/scenes/flooded/parts.json` nor the register is written.
- Term 3: the three expects are lines 300, 301 and 302. Nothing else in the file changes.

## Term 4: three logs (MEASURED; `src/scenes/flooded/made.test.ts`, one worker)

| Log on proof, `n4158/` | Head | What | Clock (AM MT) | Result |
| --- | --- | --- | --- | --- |
| `a26-red-h` | `8d2823b08` | the guarded check broken in a scratch copy that never lands (`ov-a26-red.diff`: the clause "it reads built and no made file is handed in for it" returns nothing) | 9:29:27 to 9:29:34 | RC 1, 1 of 10 red, at line 302 |
| `a26-head` | `8d2823b08` | the head as it is, with the new file, `flooded.test.ts` and `tests/scenes/checks-parts.test.ts` | 9:23:45 to 9:23:55 | RC 0, 4 files, 49 of 49 |
| `a26-waits-h` | `8d2823b08` | a scratch copy where a row of the room still waits (`ov-a26-waits.txt`: the room's parts file and its two tables as at `de2ece67d`, floor 3 a grey stand-in row) | 9:29:35 to 9:29:40 | RC 0, 10 of 10 |
| `a26-red`, `a26-waits` | `0c22693f3` | the same two before the new commit | 9:22:42 to 9:22:49, 9:22:55 to 9:23:02 | RC 1 (1 of 10, line 302); RC 0 (10 of 10) |

After each scratch run the tree's own files were copied back; `git status --short` then showed no tracked file changed.

## Term 7: the join comes from the blockout's finding (MEASURED on `8d2823b08`)

`src/scenes/flooded/made.ts` line 62:

```ts
const joinOf = (sources: WalkSources, part: string): Join | undefined => joinsOf(sources, UNIT).find((j) => j.part === part);
```

`joinsOf` is the blockout's own finding for this room (`UNIT`). There is no typed list and no reading of an id's words. `joinOf` is used at lines 86, 100 and 125.

## Term 8: the case that catches a stray made file (MEASURED)

No case reached line 125 of `made.ts` with a broken copy before this batch, so one is added, by additions only: `src/scenes/flooded/made-stray.test.ts`, commit `8d2823b08`, 98 lines in, 0 out. The copies live in memory only (`vi.doMock` of the room's parts file and its table; the files on disk are never written).

| Line | Case |
| --- | --- |
| 60 | takes the room's own joined floors, as the blockout finds them, with no fault |
| 68 | is a fault for a part that is neither a thing of the layout nor a floor joined in this room, however well it is handed in and drawn |
| 76 | is a fault for an id that has the words of a joined floor of this room and is none the blockout finds: the words of an id count for nothing |
| 86 | is a fault for a joined floor of another room: each one the blockout finds elsewhere, and this room's first joined floor under the name of each other unit |

Each stray is given a built row by script and a row of the table. Not drawn, the fault is "drawn 0 times"; drawn once as its file, the fault is line 125's "it is no thing of the layout".

How many joined floors the blockout finds in other rooms today: UNKNOWN (not counted). The case at line 86 takes every one it finds, and also this room's first joined floor under each other unit's name, so it holds either way.

Red first, on scratch copies of `made.ts` that never land:

| Log | Scratch copy | Clock (AM MT) | Result |
| --- | --- | --- | --- |
| `a26-src-red` | `ov-a26-src-red.diff`: line 125 taken out | 9:23:07 to 9:23:09 | RC 1, 3 of 4 red (lines 74, 84 and the case of line 86) |
| `a26-words` | `ov-a26-words.diff`: a join also taken by the words of an id | 9:23:15 to 9:23:17 | RC 1, 2 of 4 red (the cases of lines 76 and 86) |
| `stray-head` | none | 9:22:12 to 9:22:16 | RC 0, 4 of 4 |

## Test files touched on the branch (MEASURED)

| File | In | Out |
| --- | --- | --- |
| `src/scenes/flooded/made-stray.test.ts` (new) | 98 | 0 |
| `src/scenes/flooded/made.test.ts`, line 293 | 10 | 1 |
| `src/scenes/gate/gate.test.ts`, line 39, a comment | 1 | 1 |

The new file stands in neither list under `tests/` (`tests/QUICK-SET.txt` is not far's file). It was run by name.

## Guards on the new head `8d2823b08` (MEASURED)

| Log | Clock (AM MT) | Result |
| --- | --- | --- |
| `tsc-a26` | 9:23:55 to 9:23:58 | RC 0 |
| `quick-f3`, the quick list whole | 9:23:58 to 9:28:45 | RC 0, 300 files, 2,903 passed, 1 expected fail, 2 skipped |
| `partscheck-a26`, `node tools/parts.mjs --check` | 9:28:51 to 9:29:05 | RC 0: 2 stand-in, 344 built, 0 fallback, 2 ended |

The slow guards (`f-slow`, 11 files, 180 of 180; `read-f1`, the reading test) ran on `0c22693f3` and were not run again: the new head adds one test file and changes no source, no made file, no table (`git diff --stat 0c22693f3 8d2823b08`: 1 file, 98 insertions). No floor or solid of the walk's ground moves. `tests/core/page.test.mjs` was not run; whether this machine can run it is UNKNOWN.

## The reading test on main

`read28`, on main `c7636729f`: 9:00:52 to 9:09:01 AM MT, RC 0, 1 of 1. (`records/n4141/README.md` says it had not ended; it has.)

One barred word stands in `quick-f3.raw.log`, in the title of a standing test as the tool printed it. It is tool data and is left as printed.
