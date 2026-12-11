# n4071 (n4064 item 2): the row hands.messages turned, on a branch, for the lead's yes

Written Dec 11, 2026, at 3:20 AM MT, from the clock. Branch `agent/hands-messages-built`, tip `fa646ee01`.
Under it: `a944d28c1`, the merge of main `524329c65` into `agent/hands-messages-unknown` `bb3f422e4` (made first,
by hand, no file of mine in it: 24 files, all main's), which stands on `agent/hands-messages-proofs` `1361bf894`.
Nothing of those two is changed. The row turn is ONE commit, `fa646ee01`, 4 files. The name
`agent/hands-messages-row` was taken by an older branch of mine and is not used.

THIS COMMIT CHANGES WHAT A STANDING TEST PROVES: `src/hands/draw.test.ts`, the case of line 77, only in what it
says of that row. It waits on its branch for the lead's yes. Nothing is landed, nothing is called finished.

## The row against the section, clause by clause (rule 55, the lead's term a)

The section is `kit/03-METHOD.md`, "Words in the world". The whole reading of the row against it, all 38 clauses,
is `records/n4040/CLAUSES.md`; what was built for the ones NOT MET is `records/n4049/BUILD.md`; the four UNKNOWN
are `records/n4062/UNKNOWN.md`. Below: each of the five clauses that were NOT MET, with the case that proves it,
by file, line and title, read from the test files by code.

### Clause 13: the stone disc comes back "on the ground in front of the walker, within reach"

- The play: was there.
- The case: `src/hands/tools.test.ts` line 490: "is back on the ground in front of the walker, within reach, where its returnsTo says so: the stone disc let go over no floor has no place and no words, lies before his feet after messages.returnSeconds, and both hands take it there"
- Sha: `1361bf894`.

### Clause 16: "takes the hand that held it, or the other if that one is full"

- The play: was there.
- The case: `src/hands/tools.test.ts` line 543: "comes back into the other hand where the hand that held it is full by then, and stays there with no grip asked"
- Sha: `1361bf894`.

### Clause 17: "If both are full, what the first hand holds goes to its own `returnsTo`, or is let fall if it has none, and the thing takes that hand"

- The play: BUILT: `src/hands/systems.ts`, `makeRoom`.
- The case: `src/hands/tools.test.ts` line 563: "comes back into the hand that held it where both hands are full by then: what that hand holds goes to its own returnsTo, and the other hand keeps what it holds"
- The case: `src/hands/tools.test.ts` line 619: "lets fall what the hand that held it holds where that has no place to ride: by a state built by hand, which no walk reaches, the stone disc in both hands is let go as the thing comes back, and the thing takes the hand it was in"
- Sha: `1361bf894`; the second case `bb3f422e4`.

### Clause 19: "In the escape a thing that has gone under the rising water counts as out of reach whatever the depth"

- The play: was there.
- The case: `src/hands/tools.test.ts` line 585: "is out of reach in the escape wherever it is let go, a floor under it or none and whatever the water's depth: it has no place and no words, and is back in the hand after messages.returnSeconds"
- Sha: `1361bf894`.

### Clause 28: "English only"

- The play: was there.
- The case: `src/hands/messages.test.ts` line 1268: "is English only, as far as code can tell: messages.language says so, and every line the config has and every line the hands make is of the twenty-six letters, spaces and plain marks"
- Sha: `1361bf894`.

### Clause 21 (was UNKNOWN): the deep pool of the flooded room past its kerb, of `messages.unreachable`

- The play: BUILT: `src/hands/systems.ts`, `overDeepPool`.
- The case: `src/hands/tools.test.ts` line 664: "is out of reach over every part of the pool, a floor of the walk's ground under the hand or none: it has no place, is not drawn and has no words, and is back where it rides after messages.returnSeconds; over the ledge beside the pool it lies"
- Sha: `bb3f422e4`.

Not proved, and this branch does not say they are: clauses 23, 26 and 38 need an eye and are on the deputy's
end list.

## What the commit changes (4 files; MEASURED by `git show --numstat`)

| File | In | Out | What |
|---|---|---|---|
| `src/hands/parts.json` | 1 | 1 | The row: `state` `built`; `madeOf.by` `code`; `planned`: `kit/03-METHOD.md`, heading "Words in the world", two quotes from under it; its list gains `src/hands/systems.ts`, the file that holds the work of clauses 17 and 21 (`makeRoom`, `overDeepPool`). The list is now `src/hands/draw.ts`, `src/hands/messages.ts`, `src/hands/systems.ts`. |
| `src/hands/draw.ts` | 2 | 1 | The comment of line 5, the flag in code: "staging in code" is gone; it now says the messages are built by code where code is the planned method. No line of code changes. |
| `src/hands/draw.test.ts` | 7 | 1 | The standing case of line 77, only in what it says of that row: its title gains "the pick-up messages built by code"; a branch for that row alone says `built`, made in a way the config lists under built, not by script and with no script named. The branch for every other row that is no built file is as it was. Additions only, but for the one title line. |
| `parts/PARTS.json` | 30 | 16 | Written by `npm run parts`, not by hand. 10 rows differ from main's register: `hands.messages`, and the nine other rows of the hands, which list `src/hands/draw.ts` and carry its new sum. Counts: 23 stand-in and 323 built on main `524329c65` become 22 and 324. |

The record of the row in the register, as `npm run parts` wrote it, has the shape of the two rows built by code
(`heart.water-at-the-foot-of-the-steps`, `heart.puddle-in-front-of-the-altar`): `madeOf: { by: "code", script:
null, planned: { file, heading, words }, assets: [] }`. `standInSha256` keeps the sums of `draw.ts` and
`messages.ts` as they stood while the row was a stand-in.

## The list of the row: a true record, said plainly

The lead: "the list of a row is the record of what makes the part. When all five clauses are built and proved,
the list gains each file that holds that work, in the commit that turns the row". The work of the five clauses
that is new code lies in ONE file, `src/hands/systems.ts` (24 lines of `1361bf894`, 15 of `bb3f422e4`). Clauses
13, 16, 19 and 28 were play that was there; what was built for them is their proving cases, in
`src/hands/tools.test.ts` and `src/hands/messages.test.ts`. Test files are not in the list: no row of the hands
lists a test file.

`node tools/parts.mjs --check`, unedited, rc 0: "hash passes hands.messages: 2 of its file(s) new, changed or
gone since the sums kept of its stand-in". The two are `src/hands/systems.ts`, new in the list, and
`src/hands/draw.ts`, whose sum moved by the comment alone. By the lead's ruling a sum moved by a comment alone is
a relabel: the pass stands on `systems.ts`. `src/hands/messages.ts` stands at its kept sum.

## The runs, on the merged tree with the commit (MEASURED; one file at a time; logs `out/work/hands/n4071/`)

| Run | Files | Cases | rc | Start (MT) | Seconds |
|---|---|---|---|---|---|
| `src/hands/draw.test.ts` | 1 passed (1) | 4 passed (4) | 0 | 3:13:08 AM | 3 |
| `tests/tools`, whole | 47 passed (47) | 784 passed and 12 skipped (796) | 0 | 3:13:11 AM | 84 |
| `src/hands`, whole | 15 passed (15) | 88 passed (88) | 0 | 3:14:35 AM | 210 |
| `tests/hands/all-drawn.test.ts`, `tests/core/page-lines.test.ts`, `tests/scenes/checks-parts.test.ts` | 3 passed (3) | 22 passed (22) | 0 | 3:18:05 AM | 4 |
| `tests/hands/route-hands.test.ts` | 1 passed (1) | 13 passed (13) | 0 | 3:18:09 AM | 45 |
| `tests/scenes/hands-on*` | 4 passed (4) | 8 passed (8) | 0 | 3:18:54 AM | 53 |
| `npx tsc --noEmit` (no line of output) | - | - | 0 | 3:19:47 AM | 3 |

`node tools/parts.mjs --check`, unedited, on the commit: rc 0; "parts: 22 stand-in, 324 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it."

`tests/core/page.test.mjs` is named and NOT RUN here (n4059: it runs on the merged tree at engine's).

Before the merge, on `bb3f422e4` with the same edits: the first whole run of `tests/tools` had 1 failed of 796,
`tests/tools/status.test.mjs`, by "Hook timed out in 10000ms" in its `afterEach` (the removal of its scratch
folder, line 45); the file alone passed 13 of 13 in 3.9 s and the second whole run was rc 0. Not my file; a red
of the machine, not of the content.

## Two lines that read against each other, named

"Builders do not touch `parts/PARTS.json`" and n4025's "row state by npm run parts, never by hand". I took the
second: the register is in the commit, written by the command alone. The parts check does not pass on the tree
without it ("The register on disk does NOT read as the lists give it. Run: npm run parts.").
